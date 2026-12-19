<template>
  <div class="adm">
    <div class="adm-cabecera">
      <q-btn-toggle
        v-model="filtro"
        no-caps
        unelevated
        toggle-color="primary"
        color="white"
        text-color="dark"
        class="adm-filtro"
        :options="
          FILTROS.map((f) => ({
            label: `${t(`adminPaulabras.filtros.${f}`)} (${cuantas(f)})`,
            value: f,
          }))
        "
      />
      <div class="row q-gutter-sm">
        <q-btn
          flat
          round
          icon="refresh"
          :aria-label="t('adminPaulabras.recargar')"
          @click="cargar"
        />
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          :label="t('adminPaulabras.nueva')"
          @click="abrir()"
        />
      </div>
    </div>

    <p class="adm-explica">{{ t('adminPaulabras.explica') }}</p>

    <div v-if="cargando" class="adm-vacio"><q-spinner size="32px" color="primary" /></div>
    <div v-else-if="!visibles.length" class="adm-vacio">{{ t('adminPaulabras.sinEntradas') }}</div>

    <ul v-else class="adm-lista">
      <li v-for="e in visibles" :key="e.id" class="adm-item">
        <div class="adm-item__cab">
          <strong class="adm-item__nombre">{{ e.titulo }}</strong>
          <q-badge :color="COLOR_ESTADO[estadoDe(e)]" :label="etiquetaEstado(e)" />
          <span class="adm-item__dato">{{ t(`paulabras.${e.tipo}`) }}</span>
          <span v-if="e.nivel" class="adm-item__dato">{{ e.nivel }}</span>
          <span v-if="e.traduccion" class="adm-item__dato">{{ e.traduccion }}</span>
        </div>
        <div class="adm-item__acciones">
          <q-btn
            unelevated
            no-caps
            color="primary"
            icon="edit"
            :label="t('adminPaulabras.editar')"
            @click="abrir(e)"
          />
          <q-btn
            v-if="estadoDe(e) === 'publicadas'"
            flat
            no-caps
            color="primary"
            icon="visibility"
            :label="t('adminPaulabras.verEnWeb')"
            :href="`/Paulabras/${e.slug}`"
            target="_blank"
          />
          <q-btn
            flat
            no-caps
            color="negative"
            icon="delete"
            :label="t('adminPaulabras.borrar')"
            @click="borrar(e)"
          />
        </div>
      </li>
    </ul>

    <!-- Editor de una entrada -->
    <q-dialog v-model="dialogo" persistent maximized>
      <q-card class="ap">
        <q-card-section class="ap-cab">
          <div class="text-h6 ap-cab__titulo">
            {{ form.id ? t('adminPaulabras.editarTitulo') : t('adminPaulabras.nueva') }}
          </div>
          <q-btn
            flat
            round
            icon="close"
            :aria-label="t('adminPaulabras.cerrar')"
            :disable="guardando || subiendo"
            @click="cerrar"
          />
        </q-card-section>
        <q-separator />

        <q-card-section class="ap-cuerpo">
          <div class="ap-columnas">
            <div class="ap-campos">
              <section class="ap-bloque">
                <q-input
                  v-model="form.titulo"
                  outlined
                  maxlength="120"
                  :label="t('adminPaulabras.titulo')"
                  :hint="t('adminPaulabras.tituloAyuda')"
                />
                <q-input
                  v-model="form.traduccion"
                  outlined
                  maxlength="200"
                  :label="t('adminPaulabras.traduccion')"
                  :hint="t('adminPaulabras.traduccionAyuda')"
                />
                <div class="ap-fila">
                  <q-btn-toggle
                    v-model="form.tipo"
                    no-caps
                    unelevated
                    toggle-color="primary"
                    color="white"
                    text-color="dark"
                    class="adm-filtro"
                    :options="[
                      { label: t('paulabras.expresion'), value: 'expresion' },
                      { label: t('paulabras.palabra'), value: 'palabra' },
                    ]"
                  />
                  <q-input
                    v-model="form.fecha_publicacion"
                    outlined
                    dense
                    stack-label
                    type="date"
                    class="ap-fecha"
                    :label="t('adminPaulabras.fecha')"
                  />
                  <q-select
                    v-model="form.nivel"
                    outlined
                    dense
                    clearable
                    class="ap-nivel"
                    :options="[...NIVELES]"
                    :label="t('paulabras.nivel')"
                  />
                </div>
                <p class="ap-ayuda">{{ t('adminPaulabras.fechaAyuda') }}</p>
              </section>

              <section class="ap-bloque">
                <h3 class="ap-h3">{{ t('adminPaulabras.pronunciacion') }}</h3>
                <p class="ap-ayuda">{{ t('adminPaulabras.pronunciacionAyuda') }}</p>
                <q-input
                  v-model="form.fonetica"
                  outlined
                  maxlength="160"
                  :label="t('adminPaulabras.fonetica')"
                  :hint="t('adminPaulabras.foneticaAyuda')"
                />
                <div v-if="form.pronunciacion" class="ap-fila">
                  <audio controls preload="metadata" :src="form.pronunciacion.url" class="ap-audio" />
                  <q-btn
                    flat
                    no-caps
                    icon="delete"
                    color="negative"
                    :label="t('adminPaulabras.quitarAudio')"
                    @click="form.pronunciacion = null"
                  />
                </div>
                <div v-else class="ap-fila">
                  <q-btn
                    outline
                    no-caps
                    color="primary"
                    icon="upload"
                    :label="t('adminPaulabras.subirAudio')"
                    :loading="subiendo"
                    @click="campoAudio?.click()"
                  />
                  <input
                    ref="campoAudio"
                    type="file"
                    class="hidden"
                    :accept="EXTENSIONES_AUDIO"
                    @change="alElegirAudio"
                  />
                </div>
              </section>

              <section class="ap-bloque">
                <h3 class="ap-h3">{{ t('adminPaulabras.explicacion') }}</h3>
                <EditorTexto
                  v-model="form.explicacion_html"
                  :placeholder="t('adminPaulabras.explicacionAyuda')"
                />
                <q-input
                  v-model="form.estructura"
                  outlined
                  maxlength="200"
                  :label="t('adminPaulabras.estructura')"
                  :hint="t('adminPaulabras.estructuraAyuda')"
                />
              </section>

              <section class="ap-bloque">
                <h3 class="ap-h3">{{ t('adminPaulabras.juego') }}</h3>
                <p class="ap-ayuda">{{ t('adminPaulabras.juegoAyuda') }}</p>
                <div v-for="(rotulo, i) in OPCIONES_QUIZ" :key="rotulo" class="ap-ejemplo__campos">
                  <q-input
                    v-model="form.juego.es[i]"
                    outlined
                    dense
                    maxlength="160"
                    :label="t(`adminPaulabras.${rotulo}`)"
                  />
                  <q-input
                    v-model="form.juego.en[i]"
                    outlined
                    dense
                    maxlength="160"
                    :label="t('adminPaulabras.juegoEnIngles')"
                  />
                </div>
              </section>

              <section class="ap-bloque">
                <h3 class="ap-h3">{{ t('paulabras.ejemplos') }}</h3>
                <div v-for="(ej, i) in form.ejemplos" :key="i" class="ap-ejemplo">
                  <div class="ap-ejemplo__campos">
                    <q-input
                      v-model="ej.es"
                      outlined
                      dense
                      autogrow
                      maxlength="400"
                      :label="t('adminPaulabras.ejemploEs')"
                    />
                    <q-input
                      v-model="ej.en"
                      outlined
                      dense
                      autogrow
                      maxlength="400"
                      :label="t('adminPaulabras.ejemploEn')"
                    />
                  </div>
                  <q-btn
                    flat
                    round
                    icon="delete"
                    color="negative"
                    :aria-label="t('adminPaulabras.quitarEjemplo')"
                    @click="form.ejemplos.splice(i, 1)"
                  />
                </div>
                <q-btn
                  outline
                  no-caps
                  color="primary"
                  icon="add"
                  class="self-start"
                  :label="t('adminPaulabras.otroEjemplo')"
                  @click="form.ejemplos.push({ es: '', en: '' })"
                />
              </section>

              <section class="ap-bloque">
                <h3 class="ap-h3">{{ t('adminPaulabras.archivos') }}</h3>
                <p class="ap-ayuda">{{ t('adminPaulabras.archivosAyuda') }}</p>
                <div v-for="(a, i) in form.adjuntos" :key="a.url" class="ap-adjunto">
                  <img v-if="a.tipo === 'imagen'" :src="a.url" alt="" class="ap-adjunto__mini" />
                  <q-icon v-else :name="ICONOS[a.tipo]" size="28px" class="ap-adjunto__mini" />
                  <q-input
                    v-model="a.nombre"
                    outlined
                    dense
                    maxlength="150"
                    class="ap-adjunto__nombre"
                    :label="t(`adminPaulabras.nombres.${a.tipo}`)"
                  />
                  <div class="ap-adjunto__botones">
                    <q-btn
                      flat
                      round
                      dense
                      icon="arrow_upward"
                      :disable="i === 0"
                      :aria-label="t('adminPaulabras.subirPuesto')"
                      @click="mover(i, -1)"
                    />
                    <q-btn
                      flat
                      round
                      dense
                      icon="arrow_downward"
                      :disable="i === form.adjuntos.length - 1"
                      :aria-label="t('adminPaulabras.bajarPuesto')"
                      @click="mover(i, 1)"
                    />
                    <q-btn
                      flat
                      round
                      dense
                      icon="delete"
                      color="negative"
                      :aria-label="t('adminPaulabras.quitarArchivo')"
                      @click="form.adjuntos.splice(i, 1)"
                    />
                  </div>
                </div>
                <div class="ap-fila">
                  <q-btn
                    unelevated
                    no-caps
                    color="primary"
                    icon="upload"
                    :label="t('adminPaulabras.subirArchivo')"
                    :loading="subiendo"
                    @click="campoArchivo?.click()"
                  />
                  <input
                    ref="campoArchivo"
                    type="file"
                    multiple
                    class="hidden"
                    :accept="EXTENSIONES"
                    @change="alElegir"
                  />
                </div>
                <div class="ap-fila">
                  <q-input
                    v-model="enlaceVideo"
                    outlined
                    dense
                    class="ap-enlace"
                    :label="t('adminPaulabras.enlaceYoutube')"
                    @keydown.enter.prevent="anadirYoutube"
                  />
                  <q-btn
                    outline
                    no-caps
                    color="primary"
                    :label="t('adminPaulabras.anadir')"
                    :disable="!enlaceVideo.trim()"
                    @click="anadirYoutube"
                  />
                </div>
              </section>
            </div>

            <!-- Vista previa: el mismo componente que la web -->
            <aside class="ap-previa">
              <p class="ap-previa__rotulo">{{ t('adminPaulabras.vistaPrevia') }}</p>
              <div class="ap-previa__hoja">
                <EntradaPaulabra :entrada="previa" con-quiz previa />
              </div>
            </aside>
          </div>
        </q-card-section>

        <q-separator />
        <q-card-actions align="right" class="ap-pie">
          <q-btn
            outline
            no-caps
            color="dark"
            :label="
              form.publicada ? t('adminPaulabras.aBorrador') : t('adminPaulabras.guardarBorrador')
            "
            :disable="guardando || subiendo"
            @click="guardar(false)"
          />
          <q-btn
            unelevated
            no-caps
            color="primary"
            :label="etiquetaPublicar"
            :loading="guardando"
            :disable="subiendo"
            @click="guardar(true)"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * Pestaña «Paulabras» del panel: listado de entradas y editor con vista previa.
 *
 * Programar = publicada con fecha futura: la base de datos la enseña sola ese día.
 * Ficheros: se suben al elegirlos. Los que al final no se usan (se quitan, o se cierra sin
 * guardar) se borran del bucket para no dejar restos.
 */
import { computed, onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useI18n } from 'vue-i18n';
import { supabase } from 'src/supabaseClient';
import EditorTexto from 'src/components/admin/EditorTexto.vue';
import EntradaPaulabra from 'src/components/EntradaPaulabra.vue';
import { htmlATexto, htmlConTexto, htmlSeguro } from 'src/utils/htmlSeguro';
import { optimizarImagen } from 'src/utils/imagen';
import { hoyMadridISO, sumarDiasISO } from 'src/utils/zonaHoraria';
import {
  aSlug,
  BUCKET_PAULABRAS,
  COLUMNAS_PAULABRA,
  fechaCorta,
  idYoutube,
  NIVELES,
  paraBuscar,
  type AdjuntoPaulabra,
  type JuegoPaulabra,
  type Nivel,
  type OpcionesQuiz,
  type Paulabra,
  type Pronunciacion,
  type TipoAdjunto,
} from 'src/utils/paulabras';

type Filtro = 'publicadas' | 'programadas' | 'borradores';
/** Significado correcto y los dos falsos. */
type Trio = [string, string, string];
type Formulario = Omit<Paulabra, 'id' | 'juego' | 'nivel' | 'fonetica' | 'pronunciacion'> & {
  id: number | null;
  nivel: Nivel | null;
  fonetica: string;
  pronunciacion: Pronunciacion | null;
  juego: { es: Trio; en: Trio };
};
const OPCIONES_QUIZ = ['juegoCorrecta', 'juegoFalsa1', 'juegoFalsa2'] as const;

const $q = useQuasar();
const { t, locale } = useI18n();

const FILTROS: Filtro[] = ['publicadas', 'programadas', 'borradores'];
const COLOR_ESTADO: Record<Filtro, string> = {
  publicadas: 'positive',
  programadas: 'primary',
  borradores: 'grey-7',
};
const ICONOS: Record<TipoAdjunto, string> = {
  imagen: 'image',
  audio: 'graphic_eq',
  video: 'movie',
  documento: 'description',
  youtube: 'smart_display',
};

/** Extensión → tipo MIME con el que se guarda. Los mismos que admite el bucket. */
const FORMATOS: Record<string, { mime: string; tipo: TipoAdjunto }> = {
  webp: { mime: 'image/webp', tipo: 'imagen' },
  png: { mime: 'image/png', tipo: 'imagen' },
  jpg: { mime: 'image/jpeg', tipo: 'imagen' },
  jpeg: { mime: 'image/jpeg', tipo: 'imagen' },
  gif: { mime: 'image/gif', tipo: 'imagen' },
  mp3: { mime: 'audio/mpeg', tipo: 'audio' },
  m4a: { mime: 'audio/mp4', tipo: 'audio' },
  wav: { mime: 'audio/wav', tipo: 'audio' },
  ogg: { mime: 'audio/ogg', tipo: 'audio' },
  mp4: { mime: 'video/mp4', tipo: 'video' },
  webm: { mime: 'video/webm', tipo: 'video' },
  pdf: { mime: 'application/pdf', tipo: 'documento' },
  docx: {
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    tipo: 'documento',
  },
  pptx: {
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    tipo: 'documento',
  },
};
const EXTENSIONES = Object.keys(FORMATOS)
  .map((x) => `.${x}`)
  .join(',');
const EXTENSIONES_AUDIO = Object.entries(FORMATOS)
  .filter(([, f]) => f.tipo === 'audio')
  .map(([x]) => `.${x}`)
  .join(',');
const MAX_MB = 50;

const entradas = ref<Paulabra[]>([]);
const cargando = ref(true);
const filtro = ref<Filtro>('publicadas');

const dialogo = ref(false);
const guardando = ref(false);
const subiendo = ref(false);
const campoArchivo = ref<HTMLInputElement | null>(null);
const campoAudio = ref<HTMLInputElement | null>(null);
const enlaceVideo = ref('');
const form = ref<Formulario>(vacio());
let inicial = '';
/** Ficheros que tenía la entrada al abrirla y los subidos desde entonces. */
let rutasAntes: string[] = [];
let rutasSubidas: string[] = [];
let teniaJuego = false;
let teniaNivel = false;
let teniaFonetica = false;
let teniaPronunciacion = false;

function vacio(): Formulario {
  return {
    id: null,
    slug: '',
    titulo: '',
    tipo: 'expresion',
    traduccion: '',
    fecha_publicacion: hoyMadridISO(),
    explicacion_html: '',
    explicacion_texto: '',
    estructura: '',
    ejemplos: [{ es: '', en: '' }],
    adjuntos: [],
    nivel: null,
    fonetica: '',
    pronunciacion: null,
    juego: { es: ['', '', ''], en: ['', '', ''] },
    publicada: false,
  };
}

const estadoDe = (e: Pick<Paulabra, 'publicada' | 'fecha_publicacion'>): Filtro =>
  !e.publicada ? 'borradores' : e.fecha_publicacion > hoyMadridISO() ? 'programadas' : 'publicadas';
const cuantas = (f: Filtro) => entradas.value.filter((e) => estadoDe(e) === f).length;
const visibles = computed(() => entradas.value.filter((e) => estadoDe(e) === filtro.value));

function etiquetaEstado(e: Paulabra): string {
  const fecha = fechaCorta(e.fecha_publicacion, locale.value);
  const estado = estadoDe(e);
  if (estado === 'borradores') return t('adminPaulabras.borrador');
  return estado === 'programadas' ? t('adminPaulabras.sale', { fecha }) : fecha;
}

const aTrio = (q?: OpcionesQuiz | null): Trio => [
  q?.correcta ?? '',
  q?.falsas[0] ?? '',
  q?.falsas[1] ?? '',
];

/** Lo que se guarda: null si faltan opciones en español; el inglés, solo si está completo. */
function aJuego({ es, en }: Formulario['juego']): JuegoPaulabra | null {
  const opciones = (trio: Trio): OpcionesQuiz | null => {
    const [correcta, ...falsas] = trio.map((x) => x.trim());
    return correcta && falsas.every(Boolean) ? { correcta, falsas } : null;
  };
  const quiz = opciones(es);
  const ingles = opciones(en);
  return quiz && { ...quiz, ...(ingles ? { en: ingles } : {}) };
}

const previa = computed<Paulabra>(() => ({
  ...form.value,
  juego: aJuego(form.value.juego),
  id: form.value.id ?? 0,
  titulo: form.value.titulo || t('adminPaulabras.titulo'),
  ejemplos: form.value.ejemplos.filter((x) => x.es.trim()),
}));

const etiquetaPublicar = computed(() => {
  if (form.value.fecha_publicacion > hoyMadridISO()) {
    return t('adminPaulabras.programar', {
      fecha: fechaCorta(form.value.fecha_publicacion, locale.value),
    });
  }
  return form.value.publicada ? t('adminPaulabras.guardarCambios') : t('adminPaulabras.publicar');
});

async function cargar() {
  cargando.value = true;
  const { data, error } = await supabase
    .from('paulabras')
    .select(COLUMNAS_PAULABRA)
    .order('fecha_publicacion', { ascending: false })
    .order('id', { ascending: false });
  cargando.value = false;
  if (error) {
    console.error('Error cargando paulabras:', error);
    $q.notify({ type: 'negative', message: t('adminPaulabras.errorCargar') });
    return;
  }
  entradas.value = (data ?? []) as Paulabra[];
}

/** Una semana después de la última con fecha puesta (o hoy, si ya ha pasado). */
function fechaSugerida(): string {
  const hoy = hoyMadridISO();
  const ultima = entradas.value.filter((e) => e.publicada).map((e) => e.fecha_publicacion);
  if (!ultima.length) return hoy;
  const siguiente = sumarDiasISO(ultima.sort().at(-1) ?? hoy, 7);
  return siguiente > hoy ? siguiente : hoy;
}

function abrir(e?: Paulabra) {
  form.value = e
    ? {
        ...(JSON.parse(JSON.stringify(e)) as Paulabra),
        nivel: e.nivel ?? null,
        fonetica: e.fonetica ?? '',
        pronunciacion: e.pronunciacion ?? null,
        juego: { es: aTrio(e.juego), en: aTrio(e.juego?.en) },
      }
    : { ...vacio(), fecha_publicacion: fechaSugerida() };
  inicial = JSON.stringify(form.value);
  rutasAntes = rutasDe(form.value);
  rutasSubidas = [];
  teniaJuego = !!e?.juego;
  teniaNivel = !!e?.nivel;
  teniaFonetica = !!e?.fonetica;
  teniaPronunciacion = !!e?.pronunciacion;
  enlaceVideo.value = '';
  dialogo.value = true;
}

/** Ficheros del bucket que usa una entrada. */
const rutasDe = (e: Pick<Paulabra, 'adjuntos' | 'pronunciacion'>): string[] =>
  [...e.adjuntos.map((a) => a.ruta), e.pronunciacion?.ruta ?? ''].filter(Boolean);

async function borrarFicheros(rutas: string[]) {
  if (!rutas.length) return;
  const { error } = await supabase.storage.from(BUCKET_PAULABRAS).remove(rutas);
  // No afecta a la entrada: solo queda un fichero suelto
  if (error) console.error('No se pudieron borrar ficheros de Paulabras:', error);
}

function cerrar() {
  const descartar = () => {
    dialogo.value = false;
    void borrarFicheros(rutasSubidas);
  };
  if (JSON.stringify(form.value) === inicial) {
    descartar();
    return;
  }
  $q.dialog({
    title: t('adminPaulabras.salirTitulo'),
    message: t('adminPaulabras.salirTexto'),
    cancel: { label: t('adminPaulabras.seguir'), flat: true, noCaps: true },
    ok: { label: t('adminPaulabras.salir'), color: 'negative', unelevated: true, noCaps: true },
    persistent: true,
  }).onOk(descartar);
}

function mover(i: number, pasos: number) {
  const lista = form.value.adjuntos;
  const [x] = lista.splice(i, 1);
  if (x) lista.splice(i + pasos, 0, x);
}

function anadirYoutube() {
  const url = enlaceVideo.value.trim();
  if (!url) return;
  if (!idYoutube(url)) {
    $q.notify({ type: 'warning', message: t('adminPaulabras.enlaceNoValido') });
    return;
  }
  form.value.adjuntos.push({ tipo: 'youtube', url, ruta: '', nombre: '' });
  enlaceVideo.value = '';
}

async function alElegir(evento: Event) {
  const campo = evento.target as HTMLInputElement;
  const archivos = Array.from(campo.files ?? []);
  campo.value = ''; // permite volver a elegir el mismo archivo
  subiendo.value = true;
  for (const archivo of archivos) {
    const a = await subir(archivo);
    if (a) form.value.adjuntos.push(a);
  }
  subiendo.value = false;
}

async function alElegirAudio(evento: Event) {
  const campo = evento.target as HTMLInputElement;
  const archivo = campo.files?.[0];
  campo.value = '';
  if (!archivo) return;
  subiendo.value = true;
  const a = await subir(archivo, true);
  if (a) form.value.pronunciacion = { url: a.url, ruta: a.ruta };
  subiendo.value = false;
}

/** Sube el archivo al bucket; null si no vale o falla (ya se ha avisado). */
async function subir(archivo: File, soloAudio = false): Promise<AdjuntoPaulabra | null> {
  const extension = archivo.name.split('.').pop()?.toLowerCase() ?? '';
  const formato = FORMATOS[extension];
  if (!formato || (soloAudio && formato.tipo !== 'audio')) {
    $q.notify({
      type: 'warning',
      message: t('adminPaulabras.formatoNoValido', { nombre: archivo.name }),
    });
    return null;
  }
  if (archivo.size > MAX_MB * 1024 * 1024) {
    $q.notify({
      type: 'warning',
      message: t('adminPaulabras.demasiadoGrande', { nombre: archivo.name, mb: MAX_MB }),
    });
    return null;
  }
  try {
    const nombre = archivo.name.replace(/\.[^.]+$/, '');
    const listo =
      formato.tipo === 'imagen'
        ? await optimizarImagen(archivo)
        : { blob: archivo as Blob, extension };
    const ruta = `${Date.now()}-${aSlug(nombre).slice(0, 40) || 'archivo'}.${listo.extension}`;
    const bucket = supabase.storage.from(BUCKET_PAULABRAS);
    const { data, error } = await bucket.upload(ruta, listo.blob, {
      contentType: FORMATOS[listo.extension]?.mime ?? formato.mime,
      cacheControl: '31536000',
      upsert: false,
    });
    if (error) throw error;
    rutasSubidas.push(data.path);
    return {
      tipo: formato.tipo,
      url: bucket.getPublicUrl(data.path).data.publicUrl,
      ruta: data.path,
      // El nombre solo sirve tal cual en los documentos; en el resto lo escribe Paula
      nombre: formato.tipo === 'documento' ? nombre : '',
    };
  } catch (e) {
    console.error('Error subiendo archivo:', e);
    $q.notify({
      type: 'negative',
      message: t('adminPaulabras.errorSubir', { nombre: archivo.name }),
    });
    return null;
  }
}

/** Dirección de la entrada. No cambia al editar el título: rompería los enlaces compartidos. */
function slugLibre(titulo: string): string {
  const base = aSlug(titulo) || 'entrada';
  const usados = new Set(entradas.value.map((e) => e.slug));
  let slug = base;
  for (let n = 2; usados.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

function loQueFalta(publicar: boolean): string | null {
  const f = form.value;
  if (!f.titulo.trim()) return t('adminPaulabras.faltaTitulo');
  if (!f.fecha_publicacion) return t('adminPaulabras.faltaFecha');
  if (publicar && !htmlConTexto(f.explicacion_html)) return t('adminPaulabras.faltaExplicacion');
  const es = f.juego.es.map(paraBuscar);
  const en = f.juego.en.map(paraBuscar);
  const hayIngles = en.some(Boolean);
  if ((hayIngles || es.some(Boolean)) && !es.every(Boolean)) return t('adminPaulabras.faltaJuego');
  if (hayIngles && !en.every(Boolean)) return t('adminPaulabras.faltaJuegoEn');
  for (const opciones of [es, en]) {
    if (opciones.every(Boolean) && new Set(opciones).size < 3) {
      return t('adminPaulabras.juegoRepetido');
    }
  }
  if (f.ejemplos.some((x) => !x.es.trim() && x.en.trim())) return t('adminPaulabras.faltaEjemplo');
  return null;
}

async function guardar(publicar: boolean) {
  const aviso = loQueFalta(publicar);
  if (aviso) {
    $q.notify({ type: 'warning', message: aviso });
    return;
  }
  const f = form.value;
  const juego = aJuego(f.juego);
  const html = htmlConTexto(f.explicacion_html) ? htmlSeguro(f.explicacion_html) : '';
  const fila = {
    titulo: f.titulo.trim(),
    tipo: f.tipo,
    traduccion: f.traduccion.trim(),
    explicacion_html: html,
    explicacion_texto: htmlATexto(html),
    estructura: f.estructura.trim(),
    ejemplos: f.ejemplos.map((x) => ({ es: x.es.trim(), en: x.en.trim() })).filter((x) => x.es),
    adjuntos: f.adjuntos.map((a) => ({ ...a, nombre: a.nombre.trim() })),
    // Solo si hay algo que guardar: sin eso se puede escribir aunque falte la columna
    ...(juego || teniaJuego ? { juego } : {}),
    ...(f.nivel || teniaNivel ? { nivel: f.nivel } : {}),
    ...(f.fonetica.trim() || teniaFonetica ? { fonetica: f.fonetica.trim() } : {}),
    ...(f.pronunciacion || teniaPronunciacion ? { pronunciacion: f.pronunciacion } : {}),
    fecha_publicacion: f.fecha_publicacion,
    publicada: publicar,
    updated_at: new Date().toISOString(),
  };

  guardando.value = true;
  const tabla = supabase.from('paulabras');
  const { data, error } = await (
    f.id === null
      ? tabla.insert({ ...fila, slug: slugLibre(fila.titulo) })
      : tabla.update(fila).eq('id', f.id)
  ).select('id');
  guardando.value = false;
  // Sin filas: los permisos no han dejado guardar (p. ej. la sesión ha caducado)
  if (error || !data?.length) {
    console.error('Error guardando paulabra:', error);
    $q.notify({ type: 'negative', message: t('adminPaulabras.errorGuardar') });
    return;
  }

  const enUso = new Set(rutasDe(f));
  void borrarFicheros([...rutasAntes, ...rutasSubidas].filter((r) => !enUso.has(r)));
  dialogo.value = false;
  filtro.value = estadoDe(fila);
  $q.notify({ type: 'positive', message: t(`adminPaulabras.guardada.${filtro.value}`) });
  await cargar();
}

function borrar(e: Paulabra) {
  $q.dialog({
    title: t('adminPaulabras.borrarTitulo'),
    message: t('adminPaulabras.borrarTexto', { titulo: e.titulo }),
    cancel: { label: t('adminPaulabras.cancelar'), flat: true, noCaps: true },
    ok: { label: t('adminPaulabras.borrar'), color: 'negative', unelevated: true, noCaps: true },
    persistent: true,
  }).onOk(() => {
    void (async () => {
      const { data, error } = await supabase.from('paulabras').delete().eq('id', e.id).select('id');
      if (error || !data?.length) {
        $q.notify({ type: 'negative', message: t('adminPaulabras.errorBorrar') });
        return;
      }
      void borrarFicheros(rutasDe(e));
      entradas.value = entradas.value.filter((x) => x.id !== e.id);
    })();
  });
}

onMounted(cargar);
</script>

<style scoped src="./admin-listas.css"></style>
<style scoped>
.ap {
  display: flex;
  flex-direction: column;
  background: var(--sn-papel);
  color: var(--sn-tinta);
}
.ap-cab {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ap-cuerpo {
  flex: 1 1 auto;
  overflow-y: auto;
}
.ap-columnas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
  max-width: 1280px;
  margin-inline: auto;
}
@media (min-width: 1024px) {
  .ap-columnas {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  .ap-previa {
    position: sticky;
    top: 0;
    align-self: start;
  }
}
.ap-campos {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
}
.ap-bloque {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ap-h3 {
  font-family: var(--sn-fuente-titulos);
  font-size: var(--sn-t-h4);
  font-weight: 700;
  line-height: 1.3;
  margin: 0;
}
.ap-ayuda {
  margin: 0;
  font-size: var(--sn-t-peq);
  color: var(--sn-tinta-suave);
}
.ap-fila {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.ap-fecha {
  width: 190px;
}
.ap-nivel {
  width: 130px;
}
.ap-audio {
  flex: 0 1 320px;
  min-width: 0;
}
.ap-enlace {
  flex: 1 1 220px;
}
.ap-ejemplo {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ap-ejemplo__campos {
  flex: 1 1 auto;
  min-width: 0;
  display: grid;
  gap: 8px;
}
.ap-adjunto {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.ap-adjunto__mini {
  flex: none;
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 8px;
  background: var(--sn-burdeos-tenue);
  color: var(--sn-burdeos);
}
.ap-adjunto__nombre {
  flex: 1 1 180px;
}
.ap-previa__rotulo {
  margin: 0 0 8px;
  font-weight: 600;
}
.ap-previa__hoja {
  background: var(--sn-hoja);
  border: 1px solid var(--sn-borde);
  border-radius: var(--sn-r-tarjeta);
  padding: clamp(16px, 3vw, 28px);
}
.ap-pie {
  padding: 12px 16px;
  gap: 8px;
}
</style>
