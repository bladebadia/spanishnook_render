<template>
  <div class="ac">
    <div class="ac-cabecera">
      <div>
        <h2 class="ac-h2">{{ t('adminCursos.titulo') }}</h2>
        <p class="ac-explica">{{ t('adminCursos.explica') }}</p>
      </div>
      <div class="row q-gutter-sm">
        <q-btn flat round icon="refresh" :aria-label="t('adminCursos.recargar')" @click="cargar" />
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          :label="t('adminCursos.nuevo')"
          @click="abrir()"
        />
      </div>
    </div>

    <div v-if="cargando" class="ac-vacio"><q-spinner size="32px" color="primary" /></div>
    <div v-else-if="!fichas.length" class="ac-vacio">
      <q-icon name="school" size="48px" />
      <p>{{ t('adminCursos.vacio') }}</p>
    </div>

    <!-- Listado: un curso por tarjeta, con sus horarios -->
    <ul v-else class="ac-lista">
      <li v-for="f in fichas" :key="f.clave" class="ac-curso">
        <div class="ac-curso__cab">
          <div class="ac-curso__nombre">
            <strong>{{ f.nombre }}</strong>
            <q-badge
              :class="f.categoria === 'general' ? 'sn-sello-general' : 'sn-sello-conversacion'"
              :style="{ background: 'var(--sn-sello)' }"
              :label="
                f.categoria === 'general' ? t('adminCursos.general') : t('adminCursos.conversacion')
              "
            />
            <q-badge outline color="primary" :label="etiquetaTipo(f.tipo)" />
            <q-badge v-if="f.nivel" outline color="grey-8" :label="f.nivel" />
            <q-badge v-if="!f.visible" color="grey-7" :label="t('adminCursos.oculto')" />
          </div>
          <div class="ac-curso__acciones">
            <q-btn
              flat
              dense
              no-caps
              color="primary"
              icon="visibility"
              :label="t('adminCursos.verEnWeb')"
              :href="enlaceWeb(f)"
              target="_blank"
            />
            <q-btn
              unelevated
              dense
              no-caps
              color="primary"
              icon="edit"
              class="q-px-sm"
              :label="t('adminCursos.editar')"
              @click="abrir(f)"
            />
          </div>
        </div>

        <ul class="ac-grupos">
          <li v-for="g in f.grupos" :key="g.id" class="ac-grupo">
            <span class="ac-grupo__horario">
              <q-icon name="schedule" />
              {{ g.dias_semana.join(', ') }} · {{ g.horarios_curso.join(', ') }}
            </span>
            <q-chip dense square :color="colorEstado(g.estado_curso)" text-color="white">
              {{ etiquetaEstado(g.estado_curso) }}
            </q-chip>
            <q-chip dense square :color="colorMinimo(f, g)" text-color="white" icon="group">
              {{
                t('adminCursos.alumnosDe', { n: ocupacion[g.id] ?? 0, max: g.max_estudiantes ?? 0 })
              }}
            </q-chip>
            <q-chip v-if="g.lista_espera.length" dense square color="orange" text-color="white">
              {{ t('adminCursos.enEspera', { n: g.lista_espera.length }) }}
            </q-chip>
            <q-icon
              v-if="f.horariosSinSeparar"
              name="warning"
              color="orange"
              size="20px"
              :title="t('adminCursos.variasHoras')"
            />
          </li>
        </ul>
        <p v-if="f.minimo" class="ac-curso__minimo">
          {{ t('adminCursos.minimoLista', { n: f.minimo }) }}
        </p>
      </li>
    </ul>

    <!-- Formulario del curso -->
    <q-dialog v-model="dialogo" persistent :maximized="$q.screen.lt.md">
      <q-card class="ac-dialogo">
        <q-card-section class="row items-center no-wrap ac-dialogo__cab">
          <div class="text-h6">
            {{ form.esNuevo ? t('adminCursos.nuevoTitulo') : t('adminCursos.editarTitulo') }}
          </div>
          <q-space />
          <q-btn flat round icon="close" :aria-label="t('adminCursos.cerrar')" v-close-popup />
        </q-card-section>
        <q-separator />

        <q-card-section class="ac-cuerpo">
          <!-- 1. Lo básico -->
          <section class="ac-bloque">
            <h3 class="ac-bloque__titulo">{{ t('adminCursos.basico') }}</h3>
            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-8">
                <q-input v-model="form.nombre" filled :label="t('adminCursos.nombre') + ' *'" />
              </div>
              <div class="col-12 col-md-4 flex items-center">
                <q-toggle
                  v-model="form.visible"
                  color="positive"
                  :label="form.visible ? t('adminCursos.visible') : t('adminCursos.oculto')"
                />
              </div>

              <div class="col-12 col-md-6">
                <p class="ac-etiqueta">{{ t('adminCursos.tipo') }}</p>
                <q-option-group
                  v-model="form.tipo"
                  :options="opcionesTipo"
                  type="radio"
                  inline
                  dense
                  :disable="tipoBloqueado"
                />
                <p v-if="tipoBloqueado" class="ac-ayuda">{{ t('adminCursos.tipoBloqueado') }}</p>
              </div>
              <div class="col-12 col-md-6">
                <p class="ac-etiqueta">{{ t('adminCursos.categoria') }}</p>
                <q-option-group
                  v-model="form.categoria"
                  :options="opcionesCategoria"
                  type="radio"
                  inline
                  dense
                />
              </div>

              <div class="col-12 col-sm-6 col-md-3">
                <q-select
                  v-model="form.nivel"
                  :options="NIVELES"
                  filled
                  clearable
                  :label="t('adminCursos.nivel')"
                />
              </div>
              <div v-if="form.tipo === 'suscripcion'" class="col-12 col-sm-6 col-md-3">
                <q-select
                  v-model="form.tarifa"
                  :options="opcionesTarifa"
                  emit-value
                  map-options
                  filled
                  :label="t('adminCursos.tarifa') + ' *'"
                />
              </div>
              <div v-else class="col-12 col-sm-6 col-md-3">
                <q-input
                  v-model.number="form.precioTotalEur"
                  type="number"
                  step="0.01"
                  min="0.5"
                  filled
                  :label="t('adminCursos.precioTotal') + ' *'"
                  :hint="t('adminCursos.precioTotalAyuda')"
                />
              </div>
              <div class="col-12 col-sm-6 col-md-2">
                <q-input
                  v-model.number="form.duracion"
                  type="number"
                  step="5"
                  min="15"
                  max="240"
                  filled
                  :label="t('adminCursos.duracion')"
                />
              </div>
              <div class="col-12 col-sm-6 col-md-2">
                <q-input
                  v-model="form.fechaInicio"
                  type="date"
                  filled
                  stack-label
                  :label="t('adminCursos.fechaInicio') + (form.tipo === 'cerrado' ? ' *' : '')"
                />
              </div>
              <div v-if="form.tipo === 'cerrado'" class="col-12 col-sm-6 col-md-2">
                <q-input
                  v-model="form.fechaFin"
                  type="date"
                  filled
                  stack-label
                  :min="form.fechaInicio || undefined"
                  :label="t('adminCursos.fechaFin') + ' *'"
                />
              </div>
            </div>
          </section>

          <!-- 2. Horarios: cada uno es un grupo con sus plazas y alumnos -->
          <section class="ac-bloque">
            <h3 class="ac-bloque__titulo">{{ t('adminCursos.horarios') }}</h3>
            <p class="ac-ayuda">{{ t('adminCursos.horariosAyuda') }}</p>

            <div v-for="(h, i) in form.horarios" :key="h.clave" class="ac-horario">
              <div class="row q-col-gutter-sm items-start">
                <div class="col-12 col-md-4">
                  <q-select
                    v-model="h.dias"
                    :options="DIAS"
                    multiple
                    use-chips
                    filled
                    dense
                    :label="t('adminCursos.dias') + ' *'"
                  />
                </div>
                <div class="col-6 col-md-2">
                  <q-select
                    v-model="h.hora"
                    :options="HORAS"
                    filled
                    dense
                    :label="t('adminCursos.hora') + ' *'"
                  />
                </div>
                <div class="col-6 col-md-2">
                  <q-input
                    v-model.number="h.plazas"
                    type="number"
                    min="1"
                    max="100"
                    filled
                    dense
                    :label="t('adminCursos.plazas')"
                  />
                </div>
                <div class="col-12 col-md-4">
                  <q-select
                    v-if="h.estado !== 'Finalizado'"
                    v-model="h.estado"
                    :options="opcionesEstado"
                    emit-value
                    map-options
                    filled
                    dense
                    :label="t('adminCursos.estado')"
                  />
                  <q-chip v-else square color="grey-7" text-color="white" icon="lock">
                    {{ t('adminCursos.estados.Finalizado') }}
                  </q-chip>
                </div>
              </div>
              <p v-if="h.estado === 'Activo' && h.id && !h.meet" class="ac-ayuda">
                {{ t('adminCursos.sinMeet') }}
              </p>
              <p v-if="sesionesHorario(h) !== null" class="ac-ayuda">
                {{ t('adminCursos.sesiones', sesionesHorario(h) ?? 0) }}
              </p>

              <div class="ac-horario__pie">
                <span class="ac-horario__dato">
                  <q-icon name="group" />
                  {{ t('adminCursos.alumnosDe', { n: h.alumnos, max: h.plazas || 0 }) }}
                </span>
                <span v-if="!h.id" class="ac-horario__nuevo">
                  <q-icon name="info" /> {{ t('adminCursos.horarioNuevo') }}
                </span>
                <q-btn
                  v-if="h.id"
                  flat
                  dense
                  no-caps
                  color="info"
                  icon="group"
                  :label="t('adminCursos.verAlumnos')"
                  :loading="cargandoAlumnos === h.id"
                  @click="verAlumnos(h)"
                />
                <q-btn
                  v-if="h.id"
                  flat
                  dense
                  no-caps
                  color="orange-9"
                  icon="checklist"
                  :label="t('adminCursos.listaEspera', { n: h.espera.length })"
                  @click="abrirEspera(h)"
                />
                <q-btn
                  v-if="h.id && h.estado === 'Activo'"
                  flat
                  dense
                  no-caps
                  color="deep-purple"
                  icon="flag"
                  :label="t('adminCursos.finalizar')"
                  :loading="finalizando === h.id"
                  @click="confirmarFinalizar(h)"
                />
                <q-space />
                <q-btn
                  flat
                  dense
                  no-caps
                  color="negative"
                  icon="delete"
                  :label="t('adminCursos.quitarHorario')"
                  :disable="!sePuedeQuitar(h) || form.horarios.length === 1"
                  @click="quitarHorario(i)"
                >
                  <q-tooltip v-if="!sePuedeQuitar(h)">{{
                    t('adminCursos.noSePuedeQuitar')
                  }}</q-tooltip>
                </q-btn>
              </div>
            </div>

            <q-btn
              outline
              no-caps
              color="primary"
              icon="add"
              :label="t('adminCursos.anadirHorario')"
              @click="anadirHorario"
            />
          </section>

          <!-- 3. Página del curso -->
          <section class="ac-bloque">
            <h3 class="ac-bloque__titulo">{{ t('adminCursos.pagina') }}</h3>

            <p class="ac-etiqueta">{{ t('adminCursos.descripcion') }}</p>
            <EditorTexto v-model="form.descripcionHtml" min-height="10rem" class="q-mb-lg" />

            <q-expansion-item
              icon="format_list_numbered"
              :label="t('adminCursos.temario')"
              :caption="t('adminCursos.temarioAyuda')"
              class="ac-plegable q-mb-md"
              :default-opened="form.semanas.length > 0"
            >
              <div class="q-pa-md">
                <div v-for="(s, i) in form.semanas" :key="i" class="ac-semana">
                  <div class="row items-center q-gutter-sm q-mb-sm">
                    <q-input
                      v-model="s.titulo"
                      filled
                      dense
                      class="col"
                      :label="t('adminCursos.tituloSemana', { n: i + 1 })"
                    />
                    <q-btn
                      flat
                      round
                      dense
                      icon="arrow_upward"
                      :disable="i === 0"
                      :aria-label="t('adminCursos.subir')"
                      @click="moverSemana(i, -1)"
                    />
                    <q-btn
                      flat
                      round
                      dense
                      icon="arrow_downward"
                      :disable="i === form.semanas.length - 1"
                      :aria-label="t('adminCursos.bajar')"
                      @click="moverSemana(i, 1)"
                    />
                    <q-btn
                      flat
                      round
                      dense
                      color="negative"
                      icon="delete"
                      :aria-label="t('adminCursos.quitarSemana')"
                      @click="quitarSemana(i)"
                    />
                  </div>
                  <EditorTexto v-model="s.html" min-height="5rem" />
                </div>
                <q-btn
                  outline
                  no-caps
                  color="primary"
                  icon="add"
                  :label="t('adminCursos.anadirSemana')"
                  @click="anadirSemana"
                />
              </div>
            </q-expansion-item>

            <p class="ac-etiqueta">{{ t('adminCursos.notas') }}</p>
            <p class="ac-ayuda">{{ t('adminCursos.notasAyuda') }}</p>
            <EditorTexto v-model="form.notasHtml" corto min-height="4rem" class="q-mb-lg" />

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-5">
                <q-input
                  v-model.number="form.minimo"
                  type="number"
                  min="1"
                  max="100"
                  filled
                  clearable
                  :label="t('adminCursos.minimo')"
                  :hint="t('adminCursos.minimoAyuda')"
                />
              </div>
              <div class="col-12 col-sm-7">
                <p class="ac-etiqueta">{{ t('adminCursos.pdf') }}</p>
                <div class="row items-center q-gutter-sm">
                  <q-btn
                    color="primary"
                    unelevated
                    no-caps
                    icon="upload_file"
                    :loading="subiendoPdf"
                    :label="form.pdfUrl ? t('adminCursos.cambiarPdf') : t('adminCursos.subirPdf')"
                    @click="inputPdf?.click()"
                  />
                  <template v-if="form.pdfUrl">
                    <q-btn
                      flat
                      no-caps
                      color="primary"
                      icon="open_in_new"
                      :label="t('adminCursos.verPdf')"
                      :href="form.pdfUrl"
                      target="_blank"
                    />
                    <q-btn
                      flat
                      no-caps
                      color="negative"
                      icon="delete"
                      :label="t('adminCursos.quitarPdf')"
                      @click="form.pdfUrl = null"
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
            </div>
          </section>

          <!-- 4. Tarjeta en Clases -->
          <section class="ac-bloque">
            <q-expansion-item
              icon="style"
              :label="t('adminCursos.tarjeta')"
              :caption="t('adminCursos.tarjetaAyuda')"
              class="ac-plegable"
            >
              <div class="q-pa-md row q-col-gutter-md">
                <div class="col-12 col-md-5">
                  <SubirImagen v-model="form.imagen" />
                </div>
                <div class="col-12 col-md-7">
                  <q-input
                    v-model="form.textoTarjeta"
                    type="textarea"
                    autogrow
                    filled
                    :label="t('adminCursos.textoTarjeta')"
                  />
                </div>
                <div class="col-12 col-sm-6">
                  <q-toggle v-model="form.mostrarPromo" :label="t('adminCursos.mostrarPromo')" />
                  <q-input
                    v-if="form.mostrarPromo"
                    v-model="form.textoPromo"
                    filled
                    dense
                    maxlength="50"
                    :placeholder="t('adminCursos.promoEjemplo')"
                    :label="t('adminCursos.textoPromo')"
                  />
                </div>
                <div class="col-12 col-sm-6">
                  <q-toggle v-model="form.mostrarPrecio" :label="t('adminCursos.mostrarPrecio')" />
                  <q-input
                    v-if="form.mostrarPrecio"
                    v-model="form.precioOriginal"
                    filled
                    dense
                    :label="t('adminCursos.precioTachado')"
                    :hint="t('adminCursos.precioTachadoAyuda')"
                  />
                </div>
              </div>
            </q-expansion-item>
          </section>

          <!-- 5. Textos en inglés -->
          <section class="ac-bloque">
            <q-expansion-item
              icon="translate"
              :label="t('adminCursos.ingles')"
              :caption="t('adminCursos.inglesAyuda')"
              class="ac-plegable"
            >
              <div class="q-pa-md">
                <q-input
                  v-model="form.en.nombre"
                  filled
                  class="q-mb-md"
                  :label="t('adminCursos.nombre')"
                  :hint="form.nombre"
                />
                <p class="ac-etiqueta">{{ t('adminCursos.descripcion') }}</p>
                <EditorTexto v-model="form.en.descripcionHtml" min-height="8rem" class="q-mb-lg" />
                <template v-if="form.semanas.length">
                  <p class="ac-etiqueta">{{ t('adminCursos.temario') }}</p>
                  <div v-for="(s, i) in form.semanas" :key="i" class="ac-semana">
                    <q-input
                      v-model="form.en.semanas[i]!.titulo"
                      filled
                      dense
                      class="q-mb-sm"
                      :label="t('adminCursos.tituloSemana', { n: i + 1 })"
                      :hint="s.titulo"
                    />
                    <EditorTexto v-model="form.en.semanas[i]!.html" min-height="5rem" />
                  </div>
                </template>
                <p class="ac-etiqueta">{{ t('adminCursos.notas') }}</p>
                <EditorTexto v-model="form.en.notasHtml" corto min-height="4rem" class="q-mb-lg" />
                <q-input
                  v-model="form.en.textoTarjeta"
                  type="textarea"
                  autogrow
                  filled
                  class="q-mb-md"
                  :label="t('adminCursos.textoTarjeta')"
                  :hint="form.textoTarjeta"
                />
                <q-input
                  v-if="form.mostrarPromo"
                  v-model="form.en.textoPromo"
                  filled
                  :label="t('adminCursos.textoPromo')"
                  :hint="form.textoPromo"
                />
              </div>
            </q-expansion-item>
          </section>
        </q-card-section>

        <q-separator />
        <q-card-actions class="q-pa-md ac-dialogo__pie">
          <q-btn
            v-if="!form.esNuevo"
            flat
            no-caps
            color="negative"
            icon="delete_forever"
            :label="t('adminCursos.borrarCurso')"
            @click="confirmarBorrado"
          />
          <q-space />
          <q-btn flat no-caps :label="t('adminCursos.cancelar')" v-close-popup />
          <q-btn
            color="primary"
            unelevated
            no-caps
            icon="save"
            :label="t('adminCursos.guardar')"
            :loading="guardando"
            @click="guardar"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Lista de espera de un horario -->
    <q-dialog v-model="dialogoEspera">
      <q-card class="ac-espera">
        <q-card-section class="row items-center">
          <div class="text-h6">{{ t('adminCursos.esperaTitulo') }}</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>
        <q-separator />
        <q-card-section class="q-pa-none">
          <div v-if="cargandoEspera" class="row justify-center q-pa-lg">
            <q-spinner color="orange" size="2.5em" />
          </div>
          <div v-else-if="!espera.length" class="text-center q-pa-xl text-grey-7">
            {{ t('adminCursos.esperaVacia') }}
          </div>
          <q-list v-else separator>
            <q-item v-for="p in espera" :key="p.id">
              <q-item-section avatar>
                <q-icon :name="p.tipo === 'usuario' ? 'person' : 'mail'" color="orange" />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ p.nombre }}</q-item-label>
                <q-item-label caption>{{ p.email }}</q-item-label>
                <q-item-label v-if="p.telefono" caption>{{ p.telefono }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn
                  flat
                  round
                  color="negative"
                  icon="delete"
                  :aria-label="t('adminCursos.sacarDeEspera')"
                  @click="sacarDeEspera(p)"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * Pestaña Cursos del panel.
 *
 * Un curso es una ficha (programas_curso: descripción con formato, temario, notas,
 * mínimo de alumnos, PDF) con uno o varios horarios. Cada horario es un grupo de
 * cursos_grupales con sus plazas, alumnos, lista de espera, Meet y estado; el alumno
 * elige uno en la página del curso. Todo se guarda de una vez con guardar_curso()
 * (supabase/migrations/20261217090000_guardar_curso.sql).
 *
 * Los cursos antiguos sin ficha se ven igual y la reciben al guardarlos. Si tenían
 * varias horas en una sola fila, cada hora pasa a ser un horario (grupo) propio.
 */
import { computed, onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useI18n } from 'vue-i18n';
import { supabase } from 'src/supabaseClient';
import { escaparHtml } from 'src/utils/html';
import { fechasDelCurso, formatFechaCalendario } from 'src/utils/zonaHoraria';
import { htmlATexto, htmlConTexto, htmlSeguro } from 'src/utils/htmlSeguro';
import { limpiarTextosEn } from 'src/utils/textoCurso';
import {
  COLUMNAS_PROGRAMA,
  programaDesdeFila,
  type ProgramaCurso,
  type SemanaPrograma,
} from 'src/utils/programaCurso';
import SubirImagen from 'src/components/SubirImagen.vue';
import EditorTexto from './EditorTexto.vue';

type TipoCurso = 'suscripcion' | 'cerrado';
type Categoria = 'conversacion' | 'general';
type EstadoGrupo = 'Lista de espera' | 'Activo' | 'Completo' | 'Finalizado';

interface Grupo {
  id: number;
  programa_id: number | null;
  nombre_curso: string;
  estado_curso: EstadoGrupo;
  tipo_curso: TipoCurso;
  categoria: Categoria;
  nivel: string | null;
  dias_semana: string[];
  horarios_curso: string[];
  max_estudiantes: number | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  duracion_minutos: number | null;
  precio_curso: string | null;
  precio_total_centimos: number | null;
  stripe_price_id: string | null;
  visibilidad: boolean | null;
  imagen_tarjeta: string | null;
  texto_tarjeta: string | null;
  mostrar_promo: boolean | null;
  texto_promo: string | null;
  mostrar_precio: boolean | null;
  precio_original: string | null;
  descripcion: string | null;
  textos_en: Record<string, string> | null;
  meet_link: string | null;
  lista_espera: string[];
}

/** Lo que se ve en el listado: una ficha con sus grupos (o un curso antiguo suelto). */
interface Ficha {
  clave: string;
  programa: ProgramaCurso | null;
  grupos: Grupo[];
  nombre: string;
  tipo: TipoCurso;
  categoria: Categoria;
  nivel: string | null;
  visible: boolean;
  minimo: number | null;
  /** Curso antiguo con varias horas en una sola fila (se separan al guardarlo). */
  horariosSinSeparar: boolean;
}

interface HorarioForm {
  clave: string;
  id: number | null;
  dias: string[];
  hora: string;
  plazas: number;
  estado: EstadoGrupo;
  estadoPrevio: EstadoGrupo | null;
  alumnos: number;
  espera: string[];
  meet: boolean;
}

interface Formulario {
  esNuevo: boolean;
  programaId: number | null;
  tipoOriginal: TipoCurso | null;
  nombre: string;
  visible: boolean;
  tipo: TipoCurso;
  categoria: Categoria;
  nivel: string | null;
  tarifa: string | null;
  /** Precio visible actual (por si la tarifa no es ninguna de las conocidas). */
  precioVisible: string;
  precioTotalEur: number | null;
  duracion: number;
  fechaInicio: string;
  fechaFin: string;
  horarios: HorarioForm[];
  descripcionHtml: string;
  semanas: SemanaPrograma[];
  notasHtml: string;
  minimo: number | null;
  pdfUrl: string | null;
  imagen: string;
  textoTarjeta: string;
  mostrarPromo: boolean;
  textoPromo: string;
  mostrarPrecio: boolean;
  precioOriginal: string;
  en: {
    nombre: string;
    descripcionHtml: string;
    notasHtml: string;
    semanas: SemanaPrograma[];
    textoTarjeta: string;
    textoPromo: string;
  };
}

interface PersonaEspera {
  id: string;
  tipo: 'usuario' | 'invitado' | 'desconocido';
  nombre: string;
  email: string;
  telefono: string;
}

const { t } = useI18n();
const $q = useQuasar();

// --- Opciones fijas ---
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const HORAS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
];
const NIVELES = ['Principiante', 'Elemental', 'Intermedio', 'Avanzado', 'Nativo'];

// Tarifas mensuales de Stripe (los precios los fija Stripe; aquí solo se elige cuál)
const TARIFAS = [
  { id: 'price_1T5z4KPqNYrMmXl3YKsZ7rhm', precio: '65', clave: 'tarifaConversacion' },
  { id: 'price_1T5z3sPqNYrMmXl3xfzw2lBo', precio: '75', clave: 'tarifaNiveles' },
  { id: 'gratis', precio: '0', clave: 'tarifaGratis' },
] as const;

const opcionesTipo = computed(() => [
  { label: t('adminCursos.tipoMensual'), value: 'suscripcion' },
  { label: t('adminCursos.tipoCerrado'), value: 'cerrado' },
]);
const opcionesCategoria = computed(() => [
  { label: t('adminCursos.conversacion'), value: 'conversacion' },
  { label: t('adminCursos.general'), value: 'general' },
]);
const opcionesTarifa = computed(() =>
  TARIFAS.map((x) => ({ label: t(`adminCursos.${x.clave}`), value: x.id })),
);
const opcionesEstado = computed(() =>
  (['Lista de espera', 'Activo', 'Completo'] as const).map((e) => ({
    label: t(`adminCursos.estados.${e === 'Lista de espera' ? 'ListaEspera' : e}`),
    value: e,
  })),
);

// --- Estado ---
const programas = ref<ProgramaCurso[]>([]);
const grupos = ref<Grupo[]>([]);
const ocupacion = ref<Record<number, number>>({});
const cargando = ref(true);
const dialogo = ref(false);
const guardando = ref(false);
const subiendoPdf = ref(false);
const inputPdf = ref<HTMLInputElement | null>(null);
const cargandoAlumnos = ref<number | null>(null);
const finalizando = ref<number | null>(null);

let contador = 0;
const claveNueva = () => `h${++contador}`;

const fichas = computed<Ficha[]>(() => {
  const lista: Ficha[] = [];
  for (const p of programas.value) {
    const suyos = grupos.value.filter((g) => g.programa_id === p.id);
    const g0 = suyos[0];
    lista.push({
      clave: `p${p.id}`,
      programa: p,
      grupos: suyos,
      nombre: p.titulo || g0?.nombre_curso || '',
      tipo: g0?.tipo_curso ?? 'suscripcion',
      categoria: g0?.categoria ?? 'conversacion',
      nivel: g0?.nivel ?? null,
      visible: suyos.some((g) => g.visibilidad !== false),
      minimo: p.minimo_alumnos,
      horariosSinSeparar: false,
    });
  }
  // Cursos antiguos sin ficha
  for (const g of grupos.value.filter((x) => x.programa_id == null)) {
    lista.push({
      clave: `g${g.id}`,
      programa: null,
      grupos: [g],
      nombre: g.nombre_curso,
      tipo: g.tipo_curso,
      categoria: g.categoria,
      nivel: g.nivel,
      visible: g.visibilidad !== false,
      minimo: null,
      horariosSinSeparar: g.horarios_curso.length > 1,
    });
  }
  return lista;
});

const etiquetaTipo = (tipo: TipoCurso) =>
  tipo === 'cerrado' ? t('adminCursos.tipoCerrado') : t('adminCursos.tipoMensual');
const etiquetaEstado = (e: EstadoGrupo) =>
  t(`adminCursos.estados.${e === 'Lista de espera' ? 'ListaEspera' : e}`);
const colorEstado = (e: EstadoGrupo) =>
  ({ Activo: 'positive', Completo: 'blue-7', 'Lista de espera': 'cyan-8', Finalizado: 'grey-7' })[
    e
  ] ?? 'grey-7';
const colorMinimo = (f: Ficha, g: Grupo) =>
  !f.minimo ? 'blue-grey' : (ocupacion.value[g.id] ?? 0) >= f.minimo ? 'positive' : 'negative';
const enlaceWeb = (f: Ficha) =>
  f.programa
    ? `/ReservasCursos?programa=${f.programa.id}`
    : `/ReservasCursos?id=${f.grupos[0]?.id}`;

function normalizarGrupo(fila: Record<string, unknown>): Grupo {
  const lista = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
  return {
    ...(fila as unknown as Grupo),
    dias_semana: lista(fila.dias_semana),
    horarios_curso: lista(fila.horarios_curso),
    lista_espera: lista(fila.lista_espera),
    tipo_curso: fila.tipo_curso === 'cerrado' ? 'cerrado' : 'suscripcion',
    categoria: fila.categoria === 'general' ? 'general' : 'conversacion',
  };
}

async function cargar() {
  cargando.value = true;
  try {
    const [resProgramas, resGrupos] = await Promise.all([
      supabase
        .from('programas_curso')
        .select(COLUMNAS_PROGRAMA)
        .order('created_at', { ascending: false }),
      // admin_cursos(): todas las columnas (Meet, lista de espera), solo administración
      supabase.rpc('admin_cursos'),
    ]);
    if (resProgramas.error) throw resProgramas.error;
    if (resGrupos.error) throw resGrupos.error;
    programas.value = (resProgramas.data ?? []).map((f) =>
      programaDesdeFila(f as Record<string, unknown>),
    );
    grupos.value = ((resGrupos.data ?? []) as Record<string, unknown>[])
      .map(normalizarGrupo)
      .sort((a, b) => a.id - b.id);

    // Alumnos de cada grupo (suscripciones vivas + inscripciones pagadas)
    const cuentas = await Promise.all(
      grupos.value.map((g) => supabase.rpc('get_curso_ocupacion', { curso_id_param: g.id })),
    );
    const mapa: Record<number, number> = {};
    grupos.value.forEach((g, i) => (mapa[g.id] = Number(cuentas[i]?.data) || 0));
    ocupacion.value = mapa;
  } catch (e) {
    console.error('Error cargando cursos:', e);
    $q.notify({ type: 'negative', message: t('adminCursos.errorCargar') });
  } finally {
    cargando.value = false;
  }
}

// --- Formulario ---
const vacio = (): Formulario => ({
  esNuevo: true,
  programaId: null,
  tipoOriginal: null,
  nombre: '',
  visible: true,
  tipo: 'suscripcion',
  categoria: 'conversacion',
  nivel: null,
  tarifa: null,
  precioVisible: '',
  precioTotalEur: null,
  duracion: 90,
  fechaInicio: '',
  fechaFin: '',
  horarios: [nuevoHorario()],
  descripcionHtml: '',
  semanas: [],
  notasHtml: '',
  minimo: null,
  pdfUrl: null,
  imagen: '',
  textoTarjeta: '',
  mostrarPromo: false,
  textoPromo: '',
  mostrarPrecio: false,
  precioOriginal: '',
  en: {
    nombre: '',
    descripcionHtml: '',
    notasHtml: '',
    semanas: [],
    textoTarjeta: '',
    textoPromo: '',
  },
});

function nuevoHorario(): HorarioForm {
  return {
    clave: claveNueva(),
    id: null,
    dias: [],
    hora: '',
    plazas: 6,
    estado: 'Lista de espera',
    estadoPrevio: null,
    alumnos: 0,
    espera: [],
    meet: false,
  };
}

const form = ref<Formulario>(vacio());

/** Descripción antigua en texto plano → HTML de párrafos. */
function textoAHtml(texto: string | null | undefined): string {
  if (!texto?.trim()) return '';
  return texto
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p>${escaparHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function abrir(f?: Ficha) {
  if (!f) {
    form.value = vacio();
    dialogo.value = true;
    return;
  }
  const g0 = f.grupos[0];
  const p = f.programa;
  const en = g0?.textos_en ?? {};
  const tarifa = g0?.stripe_price_id
    ? (TARIFAS.find((x) => x.id === g0.stripe_price_id)?.id ?? g0.stripe_price_id)
    : g0?.tipo_curso === 'suscripcion'
      ? 'gratis'
      : null;

  // Cada grupo es un horario. Un curso antiguo con varias horas se separa en varios.
  const horarios: HorarioForm[] = [];
  for (const g of f.grupos) {
    const horas = g.horarios_curso.length ? g.horarios_curso : [''];
    horas.forEach((hora, i) =>
      horarios.push({
        clave: claveNueva(),
        id: i === 0 ? g.id : null,
        dias: [...g.dias_semana],
        hora: hora.slice(0, 5),
        plazas: g.max_estudiantes ?? 6,
        estado: g.estado_curso,
        estadoPrevio: i === 0 ? g.estado_curso : null,
        alumnos: i === 0 ? (ocupacion.value[g.id] ?? 0) : 0,
        espera: i === 0 ? [...g.lista_espera] : [],
        meet: i === 0 && !!g.meet_link,
      }),
    );
  }

  form.value = {
    esNuevo: false,
    programaId: p?.id ?? null,
    tipoOriginal: g0?.tipo_curso ?? null,
    nombre: p?.titulo || g0?.nombre_curso || '',
    visible: f.visible,
    tipo: g0?.tipo_curso ?? 'suscripcion',
    categoria: g0?.categoria ?? 'conversacion',
    nivel: g0?.nivel ?? null,
    tarifa,
    precioVisible: g0?.precio_curso ?? '',
    precioTotalEur: g0?.precio_total_centimos != null ? g0.precio_total_centimos / 100 : null,
    duracion: g0?.duracion_minutos ?? 90,
    fechaInicio: g0?.fecha_inicio ?? '',
    fechaFin: g0?.fecha_fin ?? '',
    horarios,
    descripcionHtml: p && htmlConTexto(p.intro_html) ? p.intro_html : textoAHtml(g0?.descripcion),
    semanas: (p?.semanas ?? []).map((s) => ({ ...s })),
    notasHtml: p?.notas_html ?? '',
    minimo: p?.minimo_alumnos ?? null,
    pdfUrl: p?.pdf_url ?? null,
    imagen: (g0?.imagen_tarjeta ?? '').replace(/^['"]|['"]$/g, '').trim(),
    textoTarjeta: g0?.texto_tarjeta ?? '',
    mostrarPromo: !!g0?.mostrar_promo,
    textoPromo: g0?.texto_promo ?? '',
    mostrarPrecio: !!g0?.mostrar_precio,
    precioOriginal: g0?.precio_original ?? '',
    en: {
      nombre: p?.textos_en.titulo || en.nombre_curso || '',
      descripcionHtml:
        p && htmlConTexto(p.textos_en.intro_html)
          ? p.textos_en.intro_html!
          : textoAHtml(en.descripcion),
      notasHtml: p?.textos_en.notas_html ?? '',
      semanas: (p?.semanas ?? []).map((_, i) => ({
        titulo: p?.textos_en.semanas?.[i]?.titulo ?? '',
        html: p?.textos_en.semanas?.[i]?.html ?? '',
      })),
      textoTarjeta: en.texto_tarjeta ?? '',
      textoPromo: en.texto_promo ?? '',
    },
  };
  dialogo.value = true;
}

// Un curso con alumnos no puede cambiar de mensual a fechas cerradas (rompería sus pagos)
const tipoBloqueado = computed(() => form.value.horarios.some((h) => h.alumnos > 0));

const sePuedeQuitar = (h: HorarioForm) => h.alumnos === 0 && !h.meet;

function anadirHorario() {
  const ultimo = form.value.horarios[form.value.horarios.length - 1];
  const nuevo = nuevoHorario();
  if (ultimo) {
    nuevo.dias = [...ultimo.dias];
    nuevo.plazas = ultimo.plazas;
  }
  form.value.horarios.push(nuevo);
}

function quitarHorario(i: number) {
  form.value.horarios.splice(i, 1);
}

/** Sesiones de un horario en un curso de fechas cerradas (null si no aplica). */
function sesionesHorario(h: HorarioForm): number | null {
  const f = form.value;
  if (f.tipo !== 'cerrado' || !f.fechaInicio || !f.fechaFin || !h.dias.length) return null;
  return fechasDelCurso(f.fechaInicio, f.fechaFin, h.dias).length;
}

// --- Temario ---
function anadirSemana() {
  const n = form.value.semanas.length + 1;
  form.value.semanas.push({ titulo: t('adminCursos.semanaN', { n }), html: '' });
  form.value.en.semanas.push({ titulo: `Week ${n}`, html: '' });
}
function quitarSemana(i: number) {
  form.value.semanas.splice(i, 1);
  form.value.en.semanas.splice(i, 1);
}
function moverSemana(i: number, paso: number) {
  for (const lista of [form.value.semanas, form.value.en.semanas]) {
    const [s] = lista.splice(i, 1);
    if (s) lista.splice(i + paso, 0, s);
  }
}

// --- PDF del temario ---
async function subirPdf(ev: Event) {
  const input = ev.target as HTMLInputElement;
  const archivo = input.files?.[0];
  input.value = '';
  if (!archivo) return;
  if (archivo.type !== 'application/pdf') {
    $q.notify({ type: 'warning', message: t('adminCursos.soloPdf') });
    return;
  }
  if (archivo.size > 20 * 1024 * 1024) {
    $q.notify({ type: 'warning', message: t('adminCursos.pdfGrande') });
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
        .toLowerCase() || 'curso';
    const ruta = `${Date.now()}-${base}.pdf`;
    const { error } = await supabase.storage
      .from('programas')
      .upload(ruta, archivo, { contentType: 'application/pdf', upsert: false });
    if (error) throw error;
    form.value.pdfUrl = supabase.storage.from('programas').getPublicUrl(ruta).data.publicUrl;
  } catch (e) {
    console.error('Error subiendo el PDF:', e);
    $q.notify({ type: 'negative', message: t('adminCursos.errorPdf') });
  } finally {
    subiendoPdf.value = false;
  }
}

// --- Guardar ---
const centimosATexto = (c: number) => (c / 100).toFixed(2).replace(/\.00$/, '').replace('.', ',');

function validar(): string | null {
  const f = form.value;
  if (!f.nombre.trim()) return t('adminCursos.errores.nombre');
  if (!f.horarios.length) return t('adminCursos.errores.sinHorarios');
  for (const [i, h] of f.horarios.entries()) {
    if (!h.dias.length) return t('adminCursos.errores.dias', { n: i + 1 });
    if (!h.hora) return t('adminCursos.errores.hora', { n: i + 1 });
    if (!Number.isInteger(Number(h.plazas)) || h.plazas < 1 || h.plazas > 100) {
      return t('adminCursos.errores.plazas', { n: i + 1 });
    }
  }
  const duracion = Number(f.duracion);
  if (!Number.isFinite(duracion) || duracion < 15 || duracion > 240)
    return t('adminCursos.errores.duracion');
  if (f.tipo === 'suscripcion' && !f.tarifa) return t('adminCursos.errores.tarifa');
  if (f.tipo === 'cerrado') {
    if (!f.fechaInicio || !f.fechaFin) return t('adminCursos.errores.fechas');
    if (f.fechaFin < f.fechaInicio) return t('adminCursos.errores.fechasOrden');
    const eur = Number(f.precioTotalEur);
    if (!Number.isFinite(eur) || eur < 0.5) return t('adminCursos.errores.precio');
    for (const [i, h] of f.horarios.entries()) {
      if (sesionesHorario(h) === 0) return t('adminCursos.errores.sinSesiones', { n: i + 1 });
    }
  }
  const minimo = f.minimo == null || (f.minimo as unknown) === '' ? null : Number(f.minimo);
  if (minimo !== null && (!Number.isInteger(minimo) || minimo < 1 || minimo > 100)) {
    return t('adminCursos.errores.minimo');
  }
  return null;
}

interface Conflicto {
  reserva_id: string;
  fecha: string;
  hora: string;
  alumno: string;
}

/**
 * Un horario activo bloquea sus horas para nuevas clases particulares, pero las ya
 * reservadas siguen ahí. Se buscan antes de guardar y, si hay, se pregunta.
 * Devuelve null si no hay que guardar, o los ids de las clases a cancelar.
 */
async function confirmarConflictos(): Promise<string[] | null> {
  const f = form.value;
  const activos = f.horarios.filter((h) => h.estado === 'Activo' || h.estado === 'Completo');
  const encontrados = new Map<string, Conflicto>();
  for (const h of activos) {
    const { data, error } = await supabase.rpc('reservas_en_conflicto', {
      p_dias: h.dias,
      p_horarios: [h.hora],
      p_duracion: Number(f.duracion) || 90,
      p_desde: f.fechaInicio || null,
      p_hasta: f.tipo === 'cerrado' ? f.fechaFin || null : null,
    });
    if (error) {
      // Sin la comprobación no se bloquea el guardado, pero queda en la consola
      console.error('No se pudieron comprobar las clases particulares:', error.message);
      continue;
    }
    for (const c of (data ?? []) as Conflicto[]) encontrados.set(c.reserva_id, c);
  }
  const lista = [...encontrados.values()].sort((a, b) =>
    `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`),
  );
  if (!lista.length) return [];

  const MAX = 15;
  const filas = lista
    .slice(0, MAX)
    .map(
      (c) =>
        `<li>${escaparHtml(formatFechaCalendario(c.fecha, 'es-ES'))} · ${escaparHtml(
          String(c.hora).slice(0, 5),
        )} · ${escaparHtml(c.alumno)}</li>`,
    )
    .join('');
  const mas =
    lista.length > MAX
      ? `<p>${escaparHtml(t('adminCursos.conflictosMas', { n: lista.length - MAX }))}</p>`
      : '';

  return new Promise((resolve) => {
    $q.dialog({
      title: t('adminCursos.conflictosTitulo'),
      message:
        `<p>${escaparHtml(t('adminCursos.conflictosTexto'))}</p><ul>${filas}</ul>${mas}` +
        `<p>${escaparHtml(t('adminCursos.conflictosAviso'))}</p>`,
      html: true,
      persistent: true,
      cancel: {
        label: t('adminCursos.revisarHorario'),
        flat: true,
        color: 'primary',
        noCaps: true,
      },
      ok: {
        label: t('adminCursos.guardarYCancelar'),
        color: 'negative',
        unelevated: true,
        noCaps: true,
      },
    })
      .onOk(() => resolve(lista.map((c) => c.reserva_id)))
      .onCancel(() => resolve(null));
  });
}

async function cancelarClases(ids: string[]) {
  const { data, error } = await supabase.functions.invoke('cancel-reserva', {
    body: { reservaIds: ids, motivo: 'curso' },
  });
  const r = (data ?? {}) as { canceladas?: number; fallidas?: number };
  if (error || (r.fallidas ?? 0) > 0) {
    console.error('Cancelación de clases por el curso:', error ?? data);
    $q.notify({
      type: 'warning',
      timeout: 0,
      closeBtn: t('adminCursos.entendido'),
      message: t('adminCursos.cancelacionParcial', { n: r.canceladas ?? 0, total: ids.length }),
    });
    return;
  }
  $q.notify({
    type: 'positive',
    message: t('adminCursos.clasesCanceladas', { n: r.canceladas ?? ids.length }),
  });
}

/** Crea el evento de Google Calendar con Meet de un horario activo que aún no lo tiene. */
async function crearMeet(id: number, h: HorarioForm) {
  const f = form.value;
  if (!f.fechaInicio) {
    $q.notify({ type: 'warning', message: t('adminCursos.meetSinFecha') });
    return;
  }
  const esCerrado = f.tipo === 'cerrado';
  // Curso cerrado: el evento empieza en la primera sesión real y acaba en la fecha de fin
  const fecha = esCerrado
    ? (fechasDelCurso(f.fechaInicio, f.fechaFin, h.dias)[0] ?? f.fechaInicio)
    : f.fechaInicio;
  try {
    const { data, error } = await supabase.functions.invoke('crear-meet', {
      body: {
        fecha,
        hora: h.hora,
        nombreCurso: f.nombre.trim(),
        esCurso: true,
        duracionMinutos: Number(f.duracion) || 90,
        diasSemana: h.dias,
        ...(esCerrado && f.fechaFin ? { fechaFin: f.fechaFin } : {}),
      },
    });
    if (error) throw error;
    const r = (data ?? {}) as { meetLink?: string; googleEventId?: string };
    if (!r.meetLink) throw new Error('Sin enlace de Meet');
    const { error: errorBd } = await supabase
      .from('cursos_grupales')
      .update({ meet_link: r.meetLink, google_event_id: r.googleEventId ?? null })
      .eq('id', id);
    if (errorBd) throw errorBd;
  } catch (e) {
    console.error('Error creando el Meet:', e);
    $q.notify({ type: 'warning', message: t('adminCursos.errorMeet') });
  }
}

/** Al activar un horario con lista de espera, ofrece avisar por correo a quienes esperan. */
function ofrecerAvisoEspera(id: number, h: HorarioForm) {
  $q.dialog({
    title: t('adminCursos.avisarTitulo'),
    message: t('adminCursos.avisarTexto', {
      n: h.espera.length,
      horario: `${h.dias.join(', ')} ${h.hora}`,
    }),
    cancel: { label: t('adminCursos.ahoraNo'), flat: true, noCaps: true },
    ok: {
      label: t('adminCursos.enviarCorreos'),
      color: 'positive',
      unelevated: true,
      noCaps: true,
    },
    persistent: true,
  }).onOk(() => {
    void (async () => {
      const { error } = await supabase.functions.invoke('notify-waitlist', {
        body: { cursoId: id, nombreCurso: form.value.nombre.trim(), listaIds: h.espera },
      });
      if (error) {
        console.error(error);
        $q.notify({ type: 'negative', message: t('adminCursos.errorCorreos') });
      } else {
        $q.notify({ type: 'positive', message: t('adminCursos.correosEnviados') });
      }
    })();
  });
}

async function guardar() {
  const error = validar();
  if (error) {
    $q.notify({ type: 'warning', message: error });
    return;
  }
  const f = form.value;

  const clasesACancelar = await confirmarConflictos();
  if (clasesACancelar === null) return;

  guardando.value = true;
  try {
    const esCerrado = f.tipo === 'cerrado';
    const tarifa = TARIFAS.find((x) => x.id === f.tarifa);
    const centimos = esCerrado ? Math.round(Number(f.precioTotalEur) * 100) : null;
    const descripcion = htmlSeguro(f.descripcionHtml);
    const descripcionEn = htmlSeguro(f.en.descripcionHtml);
    const semanas = f.semanas.map((s) => ({ titulo: s.titulo.trim(), html: htmlSeguro(s.html) }));
    const minimo = f.minimo == null || (f.minimo as unknown) === '' ? null : Number(f.minimo);

    const curso = {
      programa_id: f.programaId,
      nombre: f.nombre.trim(),
      tipo_curso: f.tipo,
      categoria: f.categoria,
      nivel: f.nivel ?? '',
      fecha_inicio: f.fechaInicio,
      fecha_fin: esCerrado ? f.fechaFin : '',
      duracion_minutos: Number(f.duracion) || 90,
      precio_curso: esCerrado ? centimosATexto(centimos ?? 0) : (tarifa?.precio ?? f.precioVisible),
      precio_total_centimos: centimos,
      stripe_price_id: esCerrado || f.tarifa === 'gratis' ? null : f.tarifa,
      visibilidad: f.visible,
      imagen_tarjeta: f.imagen.trim(),
      texto_tarjeta: f.textoTarjeta.trim(),
      mostrar_promo: f.mostrarPromo,
      texto_promo: f.mostrarPromo ? f.textoPromo.trim() : '',
      mostrar_precio: f.mostrarPrecio,
      precio_original: f.mostrarPrecio ? f.precioOriginal.trim() : '',
      // Texto plano: lo que pinta el servidor antes de que cargue el formato
      descripcion: htmlATexto(descripcion),
      textos_en_curso: limpiarTextosEn({
        nombre_curso: f.en.nombre,
        titulo_tarjeta: f.en.nombre,
        descripcion: htmlATexto(descripcionEn),
        texto_tarjeta: f.en.textoTarjeta,
        texto_promo: f.mostrarPromo ? f.en.textoPromo : '',
      }),
      intro_html: htmlConTexto(descripcion) ? descripcion : '',
      semanas,
      notas_html: htmlConTexto(f.notasHtml) ? htmlSeguro(f.notasHtml) : '',
      minimo_alumnos: minimo,
      pdf_url: f.pdfUrl,
      textos_en_programa: {
        titulo: f.en.nombre.trim(),
        intro_html: htmlConTexto(descripcionEn) ? descripcionEn : '',
        notas_html: htmlConTexto(f.en.notasHtml) ? htmlSeguro(f.en.notasHtml) : '',
        semanas: f.semanas.map((_, i) => ({
          titulo: f.en.semanas[i]?.titulo.trim() ?? '',
          html: htmlSeguro(f.en.semanas[i]?.html ?? ''),
        })),
      },
    };
    const gruposEnviar = f.horarios.map((h) => ({
      id: h.id,
      dias_semana: h.dias,
      hora: h.hora,
      max_estudiantes: Number(h.plazas),
      estado_curso: h.estado,
    }));

    const { data, error: errorRpc } = await supabase.rpc('guardar_curso', {
      p_curso: curso,
      p_grupos: gruposEnviar,
    });
    if (errorRpc) throw errorRpc;
    const ids = ((data as { grupos?: number[] } | null)?.grupos ?? []).map(Number);

    // Después de guardar: Meet de los horarios activos y aviso a la lista de espera
    for (const [i, h] of f.horarios.entries()) {
      const id = ids[i];
      if (!id) continue;
      if (h.estado === 'Activo' && !h.meet) await crearMeet(id, h);
      if (h.estado === 'Activo' && h.estadoPrevio !== 'Activo' && h.espera.length) {
        ofrecerAvisoEspera(id, h);
      }
    }
    if (clasesACancelar.length) await cancelarClases(clasesACancelar);

    $q.notify({ type: 'positive', message: t('adminCursos.guardado') });
    dialogo.value = false;
    await cargar();
  } catch (e) {
    console.error('Error guardando el curso:', e);
    const mensaje = (e as { message?: string })?.message;
    $q.notify({ type: 'negative', message: mensaje || t('adminCursos.errorGuardar') });
  } finally {
    guardando.value = false;
  }
}

// --- Borrar el curso entero ---
function confirmarBorrado() {
  const f = form.value;
  if (f.horarios.some((h) => h.alumnos > 0)) {
    $q.notify({ type: 'warning', message: t('adminCursos.borrarConAlumnos') });
    return;
  }
  $q.dialog({
    title: t('adminCursos.borrarTitulo'),
    message: t('adminCursos.borrarTexto', { nombre: f.nombre }),
    cancel: { label: t('adminCursos.cancelar'), flat: true, noCaps: true },
    ok: { label: t('adminCursos.borrarCurso'), color: 'negative', unelevated: true, noCaps: true },
    persistent: true,
  }).onOk(() => {
    void (async () => {
      const { error } = f.programaId
        ? await supabase.rpc('borrar_curso', { p_programa_id: f.programaId })
        : await supabase
            .from('cursos_grupales')
            .delete()
            .in(
              'id',
              f.horarios.map((h) => h.id).filter((id): id is number => id != null),
            );
      if (error) {
        console.error(error);
        $q.notify({ type: 'negative', message: error.message || t('adminCursos.errorGuardar') });
        return;
      }
      dialogo.value = false;
      $q.notify({ type: 'positive', message: t('adminCursos.borrado') });
      await cargar();
    })();
  });
}

// --- Alumnos de un horario ---
async function verAlumnos(h: HorarioForm) {
  if (!h.id) return;
  cargandoAlumnos.value = h.id;
  try {
    const { data: filas, error } =
      form.value.tipo === 'cerrado'
        ? await supabase
            .from('inscripciones_curso')
            .select('user_id')
            .eq('curso_id', h.id)
            .eq('estado', 'pagada')
        : await supabase
            .from('user_subscriptions')
            .select('user_id')
            .eq('course_id', h.id)
            .in('estado', ['active', 'trialing']);
    if (error) throw error;
    const ids = [...new Set(((filas ?? []) as { user_id: string }[]).map((f) => f.user_id))];
    const titulo = `${form.value.nombre} · ${h.dias.join(', ')} ${h.hora}`;
    if (!ids.length) {
      $q.dialog({ title: titulo, message: t('adminCursos.sinAlumnos') });
      return;
    }
    const { data: perfiles, error: errorPerfiles } = await supabase
      .from('datos_usuarios')
      .select('user_id, nombre, apellido1, email')
      .in('user_id', ids);
    if (errorPerfiles) throw errorPerfiles;
    const lista = ids
      .map((id) => {
        const p = (
          perfiles as { user_id: string; nombre: string; apellido1: string; email: string }[] | null
        )?.find((x) => x.user_id === id);
        return p
          ? `<li><b>${escaparHtml(p.nombre)} ${escaparHtml(p.apellido1)}</b> · ${escaparHtml(p.email)}</li>`
          : `<li>${escaparHtml(t('adminCursos.sinPerfil'))} (${escaparHtml(id)})</li>`;
      })
      .join('');
    $q.dialog({
      title: escaparHtml(titulo),
      message: `<ul class="q-pl-md">${lista}</ul>`,
      html: true,
    });
  } catch (e) {
    console.error('Error cargando alumnos:', e);
    $q.notify({ type: 'negative', message: t('adminCursos.errorAlumnos') });
  } finally {
    cargandoAlumnos.value = null;
  }
}

// --- Finalizar un horario (cancela suscripciones con reembolso proporcional) ---
function confirmarFinalizar(h: HorarioForm) {
  if (!h.id) return;
  const id = h.id;
  $q.dialog({
    title: t('adminCursos.finalizarTitulo'),
    message:
      form.value.tipo === 'cerrado'
        ? t('adminCursos.finalizarCerrado')
        : t('adminCursos.finalizarMensual'),
    persistent: true,
    cancel: { label: t('adminCursos.cancelar'), flat: true, noCaps: true },
    ok: { label: t('adminCursos.finalizar'), color: 'deep-orange', unelevated: true, noCaps: true },
  }).onOk(() => {
    void (async () => {
      finalizando.value = id;
      try {
        const { data, error } = await supabase.functions.invoke('cerrar-curso', {
          body: { courseId: id },
        });
        if (error) throw error;
        const n = (data as { procesados?: unknown[] } | null)?.procesados?.length ?? 0;
        $q.notify({ type: 'positive', message: t('adminCursos.finalizado', { n }) });
        dialogo.value = false;
        await cargar();
      } catch (e) {
        console.error('Error finalizando el curso:', e);
        $q.notify({ type: 'negative', message: t('adminCursos.errorFinalizar') });
      } finally {
        finalizando.value = null;
      }
    })();
  });
}

// --- Lista de espera de un horario ---
const dialogoEspera = ref(false);
const cargandoEspera = ref(false);
const espera = ref<PersonaEspera[]>([]);
const horarioEspera = ref<HorarioForm | null>(null);
const esUuid = (s: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

async function abrirEspera(h: HorarioForm) {
  horarioEspera.value = h;
  dialogoEspera.value = true;
  espera.value = [];
  if (!h.espera.length) return;
  cargandoEspera.value = true;
  try {
    const ids = h.espera.filter(esUuid);
    let perfiles: {
      user_id: string;
      nombre: string;
      apellido1: string;
      email: string;
      telefono: string | null;
    }[] = [];
    if (ids.length) {
      const { data, error } = await supabase
        .from('datos_usuarios')
        .select('user_id, nombre, apellido1, email, telefono')
        .in('user_id', ids);
      if (error) throw error;
      perfiles = (data ?? []) as typeof perfiles;
    }
    espera.value = h.espera.map((id): PersonaEspera => {
      if (!esUuid(id))
        return { id, tipo: 'invitado', nombre: t('adminCursos.invitado'), email: id, telefono: '' };
      const p = perfiles.find((x) => x.user_id === id);
      return p
        ? {
            id,
            tipo: 'usuario',
            nombre: `${p.nombre} ${p.apellido1}`,
            email: p.email,
            telefono: p.telefono ?? '',
          }
        : {
            id,
            tipo: 'desconocido',
            nombre: t('adminCursos.usuarioBorrado'),
            email: id,
            telefono: '',
          };
    });
  } catch (e) {
    console.error(e);
    $q.notify({ type: 'negative', message: t('adminCursos.errorEspera') });
  } finally {
    cargandoEspera.value = false;
  }
}

function sacarDeEspera(p: PersonaEspera) {
  const h = horarioEspera.value;
  if (!h?.id) return;
  const id = h.id;
  $q.dialog({
    title: t('adminCursos.sacarDeEspera'),
    message: t('adminCursos.sacarTexto', { nombre: p.nombre }),
    cancel: { label: t('adminCursos.cancelar'), flat: true, noCaps: true },
    ok: { label: t('adminCursos.sacar'), color: 'negative', unelevated: true, noCaps: true },
    persistent: true,
  }).onOk(() => {
    void (async () => {
      const nueva = h.espera.filter((x) => x !== p.id);
      const { error } = await supabase
        .from('cursos_grupales')
        .update({ lista_espera: nueva })
        .eq('id', id);
      if (error) {
        console.error(error);
        $q.notify({ type: 'negative', message: t('adminCursos.errorEspera') });
        return;
      }
      h.espera = nueva;
      espera.value = espera.value.filter((x) => x.id !== p.id);
      const g = grupos.value.find((x) => x.id === id);
      if (g) g.lista_espera = nueva;
    })();
  });
}

onMounted(cargar);
</script>

<style scoped>
.ac-cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}
.ac-h2 {
  font-family: var(--sn-fuente-titulos);
  font-size: 1.5rem;
  margin: 0 0 4px;
}
.ac-explica,
.ac-ayuda {
  margin: 0 0 10px;
  font-size: 0.875rem;
  color: var(--sn-tinta-suave, #67585a);
  max-width: 70ch;
}
.ac-vacio {
  padding: 40px 16px;
  text-align: center;
  color: var(--sn-tinta-suave, #67585a);
  border: 1px dashed var(--sn-borde, #eadfd5);
  border-radius: 14px;
}
.ac-lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ac-curso {
  background: #fff;
  border: 1px solid var(--sn-borde, #eadfd5);
  border-radius: 14px;
  padding: 16px;
}
.ac-curso__cab {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ac-curso__nombre {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 1.1rem;
}
.ac-curso__acciones {
  display: flex;
  gap: 6px;
}
.ac-curso__minimo {
  margin: 8px 0 0;
  font-size: 0.8125rem;
  color: var(--sn-tinta-suave, #67585a);
}
.ac-grupos {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ac-grupo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 8px;
}
.ac-grupo__horario {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 190px;
  font-weight: 600;
}
.ac-dialogo {
  width: 100%;
  max-width: 1000px;
}
.ac-cuerpo {
  max-height: 74vh;
  overflow-y: auto;
}
:global(.q-dialog__inner--maximized) .ac-cuerpo {
  max-height: none;
}
.ac-bloque {
  margin-bottom: 24px;
}
.ac-bloque__titulo {
  font-family: var(--sn-fuente-titulos);
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0 0 12px;
  color: var(--sn-burdeos, #851319);
}
.ac-etiqueta {
  margin: 0 0 6px;
  font-weight: 700;
}
.ac-horario {
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--sn-borde, #eadfd5);
  border-radius: 12px;
  background: var(--sn-papel, #fffdf8);
}
.ac-horario__pie {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  margin-top: 6px;
}
.ac-horario__dato {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.875rem;
  color: var(--sn-tinta-suave, #67585a);
}
.ac-horario__nuevo {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8125rem;
  color: var(--sn-sello-general, #2f6e9f);
}
.ac-semana {
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--sn-borde, #eadfd5);
  border-radius: 12px;
  background: var(--sn-papel, #fffdf8);
}
.ac-plegable {
  border: 1px solid var(--sn-borde, #eadfd5);
  border-radius: 12px;
  overflow: hidden;
}
.ac-espera {
  width: 100%;
  max-width: 520px;
}
</style>
