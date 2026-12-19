<template>
  <div class="cal">
    <div class="cal-cabecera">
      <div>
        <h2 class="cal-h2">{{ t('adminCalendario.titulo') }}</h2>
        <p class="cal-ayuda">{{ t('adminCalendario.explica') }}</p>
      </div>
      <q-btn
        flat
        round
        icon="refresh"
        :aria-label="t('adminCalendario.recargar')"
        @click="cargar"
      />
    </div>

    <div v-if="cargando" class="text-center q-pa-xl"><q-spinner size="32px" color="primary" /></div>

    <template v-else>
      <!-- 1. Mi semana -->
      <section class="cal-bloque">
        <h3 class="cal-h3">{{ t('adminCalendario.miSemana') }}</h3>
        <p class="cal-ayuda">{{ t('adminCalendario.miSemanaAyuda') }}</p>

        <div class="cal-semana" role="group" :aria-label="t('adminCalendario.miSemana')">
          <span />
          <button
            v-for="(dia, d) in nombresDias"
            :key="d"
            type="button"
            class="cal-dia"
            :title="t('adminCalendario.diaEntero', { dia: dia.largo })"
            :aria-label="t('adminCalendario.diaEntero', { dia: dia.largo })"
            @click="alternarDia(d)"
          >
            {{ dia.corto }}
          </button>
          <template v-for="hora in HORAS" :key="hora">
            <span class="cal-hora">{{ hora }}</span>
            <button
              v-for="(dia, d) in nombresDias"
              :key="d"
              type="button"
              class="cal-celda"
              :class="{ 'cal-celda--abierta': semana[d]?.includes(hora) }"
              :aria-pressed="semana[d]?.includes(hora)"
              :aria-label="`${dia.largo} ${hora}`"
              @click="alternarHora(d, hora)"
            />
          </template>
        </div>

        <div class="cal-acciones">
          <q-input
            v-model="hasta"
            type="date"
            filled
            dense
            stack-label
            :min="hoy"
            :max="maximo"
            :label="t('adminCalendario.rellenarHasta')"
          />
          <q-btn
            color="primary"
            unelevated
            no-caps
            icon="event_repeat"
            :label="t('adminCalendario.rellenar')"
            @click="verRelleno"
          />
          <q-btn
            v-if="semanaCambiada"
            flat
            no-caps
            color="primary"
            :label="t('adminCalendario.deshacer')"
            @click="semana = copiar(anterior)"
          />
        </div>
        <p class="cal-ayuda">
          <strong v-if="semanaCambiada">{{ t('adminCalendario.sinGuardar') }} </strong>
          {{
            ultimoDia
              ? t('adminCalendario.configuradoHasta', { fecha: fechaLarga(ultimoDia) })
              : t('adminCalendario.sinConfigurar')
          }}
        </p>
      </section>

      <!-- 2. Vacaciones y festivos -->
      <section class="cal-bloque">
        <h3 class="cal-h3">{{ t('adminCalendario.vacaciones') }}</h3>
        <p class="cal-ayuda">{{ t('adminCalendario.vacacionesAyuda') }}</p>
        <div class="cal-acciones">
          <q-input
            v-model="vacDesde"
            type="date"
            filled
            dense
            stack-label
            :min="hoy"
            :max="maximo"
            :label="t('adminCalendario.desde')"
          />
          <q-input
            v-model="vacHasta"
            type="date"
            filled
            dense
            stack-label
            :min="vacDesde || hoy"
            :max="maximo"
            :label="t('adminCalendario.hastaIncluido')"
          />
          <q-btn
            color="primary"
            unelevated
            no-caps
            icon="beach_access"
            :label="t('adminCalendario.cerrarDias')"
            @click="verCierre"
          />
          <q-btn
            flat
            no-caps
            color="primary"
            :label="t('adminCalendario.reabrir')"
            @click="verReapertura"
          />
        </div>
      </section>

      <!-- 3. Mes -->
      <section class="cal-bloque">
        <div class="cal-mes__cab">
          <q-btn
            flat
            round
            icon="chevron_left"
            color="primary"
            :aria-label="t('adminCalendario.mesAnterior')"
            @click="mes = sumarMesesISO(mes, -1)"
          />
          <h3 class="cal-h3 cal-mes__nombre">{{ nombreMes }}</h3>
          <q-btn
            flat
            round
            icon="chevron_right"
            color="primary"
            :aria-label="t('adminCalendario.mesSiguiente')"
            @click="mes = sumarMesesISO(mes, 1)"
          />
        </div>
        <p class="cal-ayuda">{{ t('adminCalendario.mesAyuda') }}</p>

        <div class="cal-mes">
          <span v-for="(dia, d) in nombresDias" :key="d" class="cal-mes__dia">{{ dia.corto }}</span>
          <span v-for="n in huecosMes" :key="`h${n}`" />
          <button
            v-for="c in celdasMes"
            :key="c.fecha"
            type="button"
            class="cal-fecha"
            :class="[`cal-fecha--${c.estado}`, { 'cal-fecha--hoy': c.fecha === hoy }]"
            :disabled="c.fecha < hoy"
            :aria-label="c.etiqueta"
            @click="abrirDia(c.fecha)"
          >
            <span class="cal-fecha__num">{{ c.num }}</span>
            <span class="cal-fecha__texto">{{ c.texto }}</span>
            <span v-if="c.clases" class="cal-fecha__clases">
              <q-icon name="person" size="12px" />{{ c.clases }}
            </span>
          </button>
        </div>

        <ul class="cal-leyenda">
          <li><i class="cal-fecha--abierto" />{{ t('adminCalendario.abierto') }}</li>
          <li><i class="cal-fecha--puntual" />{{ t('adminCalendario.puntual') }}</li>
          <li><i class="cal-fecha--cerrado" />{{ t('adminCalendario.cerrado') }}</li>
          <li><i class="cal-fecha--vacio" />{{ t('adminCalendario.vacio') }}</li>
          <li><q-icon name="person" />{{ t('adminCalendario.reservadas') }}</li>
        </ul>
      </section>
    </template>

    <!-- Resumen antes de guardar -->
    <q-dialog v-model="resumenAbierto" persistent>
      <q-card class="cal-dialogo">
        <q-card-section>
          <div class="text-h6">{{ resumen.titulo }}</div>
          <p class="q-mt-sm q-mb-none">{{ resumen.texto }}</p>
          <p v-if="!cambios.length" class="q-mt-sm q-mb-none">
            {{ t('adminCalendario.nadaQueCambiar') }}
          </p>
          <p v-else-if="!plan" class="q-mt-sm q-mb-none">
            {{ t('adminCalendario.seCierranDias', cambios.length) }}
          </p>
        </q-card-section>
        <q-card-section v-if="plan" class="q-pt-none">
          <ul class="cal-lista">
            <li v-if="plan.abiertos">{{ t('adminCalendario.seAbren', plan.abiertos) }}</li>
            <li v-if="plan.cerrados">{{ t('adminCalendario.seCierran', plan.cerrados) }}</li>
            <li v-if="plan.festivos.length">
              {{ t('adminCalendario.respetaFestivos', plan.festivos.length) }}
              <span class="cal-fechas">{{ listaFechas(plan.festivos) }}</span>
            </li>
            <li v-if="plan.manuales.length">
              {{ t('adminCalendario.respetaManuales', plan.manuales.length) }}
              <span class="cal-fechas">{{ listaFechas(plan.manuales) }}</span>
            </li>
          </ul>
          <q-toggle
            v-if="plan.manuales.length || incluirManuales"
            v-model="incluirManuales"
            :label="t('adminCalendario.incluirManuales')"
          />
        </q-card-section>
        <q-card-section v-if="afectadas.length" class="q-pt-none">
          <div class="sn-nota q-pa-md">
            <strong>{{ t('adminCalendario.conReservas', afectadas.length) }}</strong>
            <ul class="cal-lista q-mb-sm">
              <li v-for="r in afectadas.slice(0, 12)" :key="r.id">
                {{ fechaLarga(r.fecha) }} · {{ r.hora.slice(0, 5) }} · {{ r.alumno }}
              </li>
              <li v-if="afectadas.length > 12">
                {{ t('adminCalendario.yMas', { n: afectadas.length - 12 }) }}
              </li>
            </ul>
            {{ t('adminCalendario.siguenEnPie') }}
          </div>
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn v-close-popup flat no-caps :label="t('adminCalendario.cancelar')" />
          <q-btn
            color="primary"
            unelevated
            no-caps
            :label="t('adminCalendario.guardar')"
            :disable="!cambios.length"
            :loading="guardando"
            @click="confirmar"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Un día -->
    <q-dialog v-model="diaAbierto">
      <q-card class="cal-dialogo">
        <q-card-section class="row items-center no-wrap">
          <div class="text-h6">{{ fechaLarga(diaFecha) }}</div>
          <q-space />
          <q-btn
            v-close-popup
            flat
            round
            dense
            icon="close"
            :aria-label="t('adminCalendario.cancelar')"
          />
        </q-card-section>
        <q-card-section class="q-pt-none">
          <p class="cal-ayuda">{{ t('adminCalendario.diaAyuda') }}</p>
          <div class="cal-horas">
            <button
              v-for="hora in HORAS"
              :key="hora"
              type="button"
              class="cal-chip"
              :class="{ 'cal-chip--abierta': diaHoras.includes(hora) }"
              :aria-pressed="diaHoras.includes(hora)"
              @click="diaHoras = alternar(diaHoras, hora)"
            >
              {{ hora }}
              <q-icon v-if="horasReservadas.has(hora)" name="person" size="14px" />
            </button>
          </div>
          <ul v-if="reservasDelDia.length" class="cal-lista q-mt-md">
            <li v-for="r in reservasDelDia" :key="r.id">
              {{ r.hora.slice(0, 5) }} · {{ r.alumno }}
            </li>
          </ul>
          <p v-if="fueraDelDia" class="sn-nota q-pa-sm q-mt-md q-mb-none">
            {{ t('adminCalendario.conReservas', fueraDelDia) }}
            {{ t('adminCalendario.siguenEnPie') }}
          </p>
        </q-card-section>
        <q-card-actions class="q-pa-md">
          <q-btn
            flat
            no-caps
            color="primary"
            :label="t('adminCalendario.usarSemana')"
            @click="diaHoras = [...(anterior[indiceDia(diaFecha)] ?? [])]"
          />
          <q-btn
            flat
            no-caps
            color="primary"
            :label="t('adminCalendario.cerrarDia')"
            @click="diaHoras = []"
          />
          <q-space />
          <q-btn
            color="primary"
            unelevated
            no-caps
            :label="t('adminCalendario.guardar')"
            :loading="guardando"
            @click="guardarDia"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * Pestaña Calendario del panel: horas en las que los alumnos pueden reservar.
 * Paula marca su semana tipo y la aplica hasta una fecha; luego solo toca excepciones
 * (vacaciones o un día suelto). Reglas en src/utils/semanaTipo.ts.
 */
import { computed, onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useI18n } from 'vue-i18n';
import { supabase } from 'src/supabaseClient';
import { formatFechaCorta, hoyMadridISO, sumarMesesISO } from 'src/utils/zonaHoraria';
import {
  deducirSemana,
  indiceDia,
  mismasHoras,
  ordenarHoras,
  planificarCierre,
  planificarSemana,
  rangoFechas,
  reservasFuera,
  semanaVacia,
  type DiaCalendario,
  type Plan,
  type Semana,
  type TipoDia,
} from 'src/utils/semanaTipo';

interface Reserva {
  id: string;
  fecha: string;
  hora: string;
  alumno: string;
}
interface Perfil {
  user_id: string;
  nombre: string | null;
  apellido1: string | null;
  email: string | null;
}

const { t, locale } = useI18n();
const $q = useQuasar();

const HORAS = Array.from({ length: 14 }, (_, i) => `${String(i + 8).padStart(2, '0')}:00`);
/** Al abrir un día entero desde su nombre. */
const HORAS_HABITUALES = HORAS.filter((h) => h >= '09:00' && h <= '19:00' && h !== '14:00');

const hoy = hoyMadridISO();
const maximo = sumarMesesISO(hoy, 18);

const cargando = ref(true);
const guardando = ref(false);
const dias = ref<DiaCalendario[]>([]);
const reservas = ref<Reserva[]>([]);
/** Semana en edición y la que hay ahora mismo en el calendario. */
const semana = ref<Semana>(semanaVacia());
const anterior = ref<Semana>(semanaVacia());
const hasta = ref('');
const vacDesde = ref('');
const vacHasta = ref('');
const mes = ref(`${hoy.slice(0, 7)}-01`);

const copiar = (s: Semana): Semana => s.map((h) => [...h]);
const alternar = (horas: string[], h: string) =>
  horas.includes(h) ? horas.filter((x) => x !== h) : ordenarHoras([...horas, h]);

// --- Fechas en el idioma de la web ---
const formatear = (fecha: string, opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale.value, { timeZone: 'UTC', ...opciones }).format(
    new Date(`${fecha}T12:00:00Z`),
  );
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fechaLarga = (fecha: string) =>
  fecha
    ? formatear(fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '';
const listaFechas = (fechas: string[]) =>
  fechas
    .slice(0, 12)
    .map((f) => formatFechaCorta(f, locale.value))
    .join(', ') + (fechas.length > 12 ? '…' : '');
// 2024-01-01 fue lunes
const nombresDias = computed(() =>
  rangoFechas('2024-01-01', '2024-01-07').map((f) => ({
    corto: mayuscula(formatear(f, { weekday: 'short' })),
    largo: formatear(f, { weekday: 'long' }),
  })),
);

/** Último día con horas abiertas. */
const ultimoDia = computed(() =>
  dias.value.reduce(
    (m, d) => (d.horario.length && d.fecha >= hoy && d.fecha > m ? d.fecha : m),
    '',
  ),
);

// --- Carga ---
async function cargar() {
  cargando.value = true;
  try {
    const [resDias, resReservas] = await Promise.all([
      supabase
        .from('Calendario')
        .select('fecha, tipo_dia, horario')
        .gte('fecha', sumarMesesISO(hoy, -3))
        .order('fecha'),
      supabase
        .from('reservas')
        .select('id, fecha, hora, user_id')
        .gte('fecha', hoy)
        .eq('estado', 'confirmada')
        .order('fecha')
        .order('hora'),
    ]);
    if (resDias.error) throw resDias.error;
    if (resReservas.error) throw resReservas.error;

    dias.value = (
      (resDias.data ?? []) as { fecha: string; tipo_dia: TipoDia; horario: string[] | null }[]
    ).map((d) => ({ ...d, horario: ordenarHoras(d.horario ?? []) }));

    const filas = (resReservas.data ?? []) as (Omit<Reserva, 'alumno'> & { user_id: string })[];
    const nombres = new Map<string, string>();
    const ids = [...new Set(filas.map((r) => r.user_id))];
    if (ids.length) {
      const { data } = await supabase
        .from('datos_usuarios')
        .select('user_id, nombre, apellido1, email')
        .in('user_id', ids);
      for (const p of (data ?? []) as Perfil[]) {
        nombres.set(p.user_id, [p.nombre, p.apellido1].filter(Boolean).join(' ') || p.email || '');
      }
    }
    reservas.value = filas.map((r) => ({
      id: r.id,
      fecha: r.fecha,
      hora: r.hora,
      alumno: nombres.get(r.user_id) || t('adminCalendario.alumno'),
    }));

    anterior.value = deducirSemana(dias.value, hoy);
    semana.value = copiar(anterior.value);
    if (!hasta.value) {
      const minimo = sumarMesesISO(hoy, 6);
      hasta.value = ultimoDia.value > minimo ? ultimoDia.value : minimo;
    }
  } catch (e) {
    console.error('Error cargando el calendario:', e);
    $q.notify({ type: 'negative', message: t('adminCalendario.errorCargar') });
  } finally {
    cargando.value = false;
  }
}

// --- Mi semana ---
const semanaCambiada = computed(() =>
  semana.value.some((h, i) => !mismasHoras(h, anterior.value[i] ?? [])),
);
function alternarHora(d: number, hora: string) {
  semana.value[d] = alternar(semana.value[d] ?? [], hora);
}
function alternarDia(d: number) {
  semana.value[d] = semana.value[d]?.length ? [] : [...HORAS_HABITUALES];
}

// --- Resumen y guardado ---
type TipoResumen = 'relleno' | 'cierre' | 'reapertura';
const resumenAbierto = ref(false);
const incluirManuales = ref(false);
const resumen = ref<{ tipo: TipoResumen; titulo: string; texto: string }>({
  tipo: 'relleno',
  titulo: '',
  texto: '',
});

const plan = computed<Plan | null>(() => {
  if (resumen.value.tipo === 'cierre') return null;
  const reapertura = resumen.value.tipo === 'reapertura';
  return planificarSemana({
    dias: dias.value,
    semana: reapertura ? anterior.value : semana.value,
    anterior: anterior.value,
    desde: reapertura ? vacDesde.value : hoy,
    hasta: reapertura ? vacHasta.value : hasta.value,
    incluirManuales: incluirManuales.value,
    incluirFestivos: reapertura,
  });
});
const cambios = computed(
  () => plan.value?.cambios ?? planificarCierre(dias.value, vacDesde.value, vacHasta.value),
);
const afectadas = computed(() =>
  resumen.value.tipo === 'cierre'
    ? // Todas las del rango, también las de días que ya estaban cerrados
      reservas.value.filter((r) => r.fecha >= vacDesde.value && r.fecha <= vacHasta.value)
    : reservasFuera(reservas.value, cambios.value),
);

function abrirResumen(tipo: TipoResumen, titulo: string, texto: string) {
  incluirManuales.value = false;
  resumen.value = { tipo, titulo, texto };
  if (!cambios.value.length && !plan.value?.manuales.length) {
    $q.notify({ type: 'info', message: t('adminCalendario.nadaQueCambiar') });
    return;
  }
  resumenAbierto.value = true;
}

function rangoValido(desde: string, fin: string): boolean {
  if (desde && fin && desde >= hoy && fin >= desde && fin <= maximo) return true;
  $q.notify({ type: 'warning', message: t('adminCalendario.rangoNoValido') });
  return false;
}

function verRelleno() {
  if (!rangoValido(hoy, hasta.value)) return;
  if (!semana.value.some((h) => h.length)) {
    $q.notify({ type: 'warning', message: t('adminCalendario.semanaSinHoras') });
    return;
  }
  abrirResumen(
    'relleno',
    t('adminCalendario.rellenar'),
    t('adminCalendario.rellenarTexto', { fecha: fechaLarga(hasta.value) }),
  );
}

/** Cerrar o reabrir el rango elegido (sin segunda fecha, un solo día). */
function verRango(tipo: 'cierre' | 'reapertura', titulo: string) {
  if (!vacHasta.value) vacHasta.value = vacDesde.value;
  if (!rangoValido(vacDesde.value, vacHasta.value)) return;
  const texto =
    vacDesde.value === vacHasta.value
      ? mayuscula(fechaLarga(vacDesde.value))
      : t('adminCalendario.delAl', {
          desde: fechaLarga(vacDesde.value),
          hasta: fechaLarga(vacHasta.value),
        });
  abrirResumen(tipo, titulo, texto);
}
const verCierre = () => verRango('cierre', t('adminCalendario.cerrarDias'));
const verReapertura = () => verRango('reapertura', t('adminCalendario.reabrir'));

async function guardarDias(filas: DiaCalendario[]): Promise<boolean> {
  guardando.value = true;
  // Una sola escritura: o se guardan todos los días o ninguno
  const { error } = await supabase.from('Calendario').upsert(
    filas.map((f) => ({ ...f, updated_at: new Date().toISOString() })),
    { onConflict: 'fecha' },
  );
  guardando.value = false;
  if (error) {
    console.error('Error guardando el calendario:', error);
    $q.notify({ type: 'negative', message: t('adminCalendario.errorGuardar') });
    return false;
  }
  $q.notify({ type: 'positive', message: t('adminCalendario.guardado', filas.length) });
  return true;
}

/** Recarga sin perder los cambios a medias de "Mi semana". */
async function recargarConservandoSemana() {
  const enEdicion = semanaCambiada.value ? copiar(semana.value) : null;
  await cargar();
  if (enEdicion) semana.value = enEdicion;
}

async function confirmar() {
  const { tipo } = resumen.value;
  if (!(await guardarDias(cambios.value))) return;
  resumenAbierto.value = false;
  if (tipo === 'relleno') {
    await cargar();
  } else {
    await recargarConservandoSemana();
    vacDesde.value = vacHasta.value = '';
  }
}

// --- Mes ---
const nombreMes = computed(() =>
  mayuscula(formatear(mes.value, { month: 'long', year: 'numeric' })),
);
const huecosMes = computed(() => indiceDia(mes.value));
const porFecha = computed(() => new Map(dias.value.map((d) => [d.fecha, d])));
const celdasMes = computed(() => {
  const [y = 2026, m = 1] = mes.value.split('-').map(Number);
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: total }, (_, i) => {
    const fecha = `${mes.value.slice(0, 7)}-${String(i + 1).padStart(2, '0')}`;
    const d = porFecha.value.get(fecha);
    const horas = d && d.tipo_dia !== 'festivo' ? d.horario : [];
    let estado = 'puntual';
    if (!d) estado = 'vacio';
    else if (!horas.length) estado = 'cerrado';
    // Los días pasados no se comparan: la semana de entonces podía ser otra
    else if (fecha < hoy || mismasHoras(horas, anterior.value[indiceDia(fecha)] ?? [])) {
      estado = 'abierto';
    }

    let texto = '';
    if (estado === 'cerrado') texto = t('adminCalendario.cerrado');
    else if (horas.length) texto = t('adminCalendario.horas', horas.length);

    const clases = reservas.value.filter((r) => r.fecha === fecha).length;
    const partes = [fechaLarga(fecha), texto || t('adminCalendario.vacio')];
    if (clases) partes.push(`${t('adminCalendario.reservadas')}: ${clases}`);
    return { fecha, num: i + 1, estado, texto, clases, etiqueta: partes.join(', ') };
  });
});

// --- Un día ---
const diaAbierto = ref(false);
const diaFecha = ref('');
const diaHoras = ref<string[]>([]);
const reservasDelDia = computed(() => reservas.value.filter((r) => r.fecha === diaFecha.value));
const horasReservadas = computed(
  () => new Set(reservasDelDia.value.map((r) => r.hora.slice(0, 5))),
);
const fueraDelDia = computed(
  () => [...horasReservadas.value].filter((h) => !diaHoras.value.includes(h)).length,
);

function abrirDia(fecha: string) {
  const d = porFecha.value.get(fecha);
  diaFecha.value = fecha;
  diaHoras.value = d && d.tipo_dia !== 'festivo' ? [...d.horario] : [];
  diaAbierto.value = true;
}

async function guardarDia() {
  const horario = ordenarHoras(diaHoras.value);
  const comoSemana = mismasHoras(horario, anterior.value[indiceDia(diaFecha.value)] ?? []);
  let tipo_dia: TipoDia = comoSemana ? 'laborable' : 'especial';
  if (!horario.length) tipo_dia = 'festivo';
  if (!(await guardarDias([{ fecha: diaFecha.value, tipo_dia, horario }]))) return;
  diaAbierto.value = false;
  await recargarConservandoSemana();
}

onMounted(cargar);
</script>

<style scoped>
.cal-cabecera {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.cal-h2,
.cal-h3 {
  font-family: var(--sn-fuente-titulos);
  margin: 0 0 4px;
}
.cal-h2 {
  font-size: 1.5rem;
}
.cal-h3 {
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.4;
  color: var(--sn-burdeos);
}
.cal-ayuda {
  margin: 0 0 12px;
  max-width: 70ch;
  font-size: 0.875rem;
  color: var(--sn-tinta-suave);
}
.cal-bloque {
  background: #fff;
  border: 1px solid var(--sn-borde);
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 16px;
}
.cal button:focus-visible,
.cal-dialogo button:focus-visible {
  outline: 3px solid var(--sn-foco);
  outline-offset: 1px;
}

/* Mi semana: horas en filas, días en columnas */
.cal-semana {
  display: grid;
  grid-template-columns: 44px repeat(7, minmax(0, 1fr));
  gap: 4px;
  max-width: 640px;
}
.cal-dia,
.cal-hora,
.cal-mes__dia {
  font-size: 0.8125rem;
  font-weight: 700;
  text-align: center;
}
.cal-dia {
  border: 0;
  background: none;
  color: var(--sn-burdeos);
  padding: 6px 0;
  cursor: pointer;
  border-radius: 6px;
}
.cal-dia:hover {
  background: var(--sn-burdeos-tenue);
}
.cal-hora {
  align-self: center;
  font-weight: 600;
  color: var(--sn-tinta-suave);
}
.cal-celda {
  height: 32px;
  border: 1px solid var(--sn-borde);
  border-radius: 6px;
  background: var(--sn-papel);
  cursor: pointer;
}
.cal-celda:hover {
  border-color: var(--sn-oliva);
}
.cal-celda--abierta {
  background: var(--sn-oliva-vivo);
  border-color: var(--sn-oliva);
}
.cal-acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 16px 0 10px;
}

/* Mes */
.cal-mes__cab {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.cal-mes__nombre {
  margin: 0;
}
.cal-mes {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
}
.cal-fecha {
  position: relative;
  min-height: 64px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  border: 1px solid var(--sn-borde);
  border-radius: 8px;
  color: var(--sn-tinta);
  cursor: pointer;
}
.cal-fecha:disabled {
  opacity: 0.45;
  cursor: default;
}
.cal-fecha--abierto {
  background: #edf4de;
  border-color: #cfdfae;
}
.cal-fecha--puntual {
  background: var(--sn-nota);
  border-color: var(--sn-nota-borde);
}
.cal-fecha--cerrado {
  background: var(--sn-burdeos-tenue);
  border-color: #e6c9c4;
}
.cal-fecha--vacio {
  background: var(--sn-papel);
}
.cal-fecha--hoy {
  box-shadow: inset 0 0 0 2px var(--sn-burdeos);
}
.cal-fecha__num {
  font-weight: 700;
}
.cal-fecha__texto {
  font-size: 0.75rem;
}
.cal-fecha__clases {
  position: absolute;
  top: 6px;
  right: 6px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #fff;
  background: var(--sn-burdeos);
}
.cal-leyenda {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  font-size: 0.8125rem;
}
.cal-leyenda li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.cal-leyenda i {
  width: 14px;
  height: 14px;
  border: 1px solid var(--sn-borde);
  border-radius: 4px;
}

/* Diálogos */
.cal-dialogo {
  width: 100%;
  max-width: 560px;
}
.cal-dialogo .text-h6::first-letter {
  text-transform: uppercase;
}
.cal-lista {
  margin: 0;
  padding-left: 1.2em;
}
.cal-fechas {
  display: block;
  font-size: 0.8125rem;
  color: var(--sn-tinta-suave);
}
.cal-horas {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
  gap: 8px;
}
.cal-chip {
  min-height: 40px;
  border: 1px solid var(--sn-borde);
  border-radius: 8px;
  background: var(--sn-papel);
  color: var(--sn-tinta);
  font-weight: 600;
  cursor: pointer;
}
.cal-chip--abierta {
  background: #e3eecb;
  border-color: var(--sn-oliva);
}

@media (max-width: 599px) {
  .cal-bloque {
    padding: 12px;
  }
  .cal-semana {
    grid-template-columns: 40px repeat(7, minmax(0, 1fr));
    gap: 3px;
  }
  .cal-acciones > * {
    flex: 1 1 100%;
  }
  .cal-mes {
    gap: 3px;
  }
  .cal-fecha {
    min-height: 58px;
    padding: 4px;
  }
  .cal-fecha__texto {
    font-size: 0.625rem;
  }
  .cal-fecha__clases {
    top: 4px;
    right: 3px;
    padding: 0 4px;
    font-size: 0.625rem;
  }
}
</style>
