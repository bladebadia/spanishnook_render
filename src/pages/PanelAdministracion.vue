<template>
  <q-page class="q-pa-lg">
    <!-- Header -->
    <div class="row items-center flex flex-center q-pa-lg q-mb-md">
      <q-no-ssr>
        <p v-if="user?.user_metadata?.nombre" class="subtitulo-responsivo">
          PANEL DE ADMINISTRACIÓN - {{ seccionActual.toUpperCase() }}
        </p>
      </q-no-ssr>
    </div>

    <!-- Menú lateral y contenido -->
    <div class="row q-col-gutter-lg">
      <!-- Menú lateral izquierdo -->
      <div class="col-12 col-md-3">
        <q-card class="sticky-menu">
          <q-list padding class="menu-lateral">
            <q-item
              clickable
              v-ripple
              :active="seccionActual === 'calendario'"
              @click="cambiarSeccion('calendario')"
              class="menu-item"
            >
              <q-item-section avatar>
                <q-icon name="event" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Calendario</q-item-label>
              </q-item-section>
            </q-item>

            <q-item
              clickable
              v-ripple
              :active="seccionActual === 'cursos'"
              @click="cambiarSeccion('cursos')"
              class="menu-item"
            >
              <q-item-section avatar>
                <q-icon name="school" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Cursos </q-item-label>
              </q-item-section>
            </q-item>

            <q-item
              clickable
              v-ripple
              :active="seccionActual === 'particulares'"
              @click="cambiarSeccion('particulares')"
              class="menu-item"
            >
              <q-item-section avatar>
                <q-icon name="person" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Clases Particulares</q-item-label>
              </q-item-section>
            </q-item>
            <q-item
              clickable
              v-ripple
              :active="seccionActual === 'materiales'"
              @click="cambiarSeccion('materiales')"
              class="menu-item"
            >
              <q-item-section avatar>
                <q-icon name="menu_book" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Materiales y Cuadernos</q-item-label>
              </q-item-section>
            </q-item>
            <q-item
              clickable
              v-ripple
              :active="seccionActual === 'opiniones'"
              @click="cambiarSeccion('opiniones')"
              class="menu-item"
            >
              <q-item-section avatar>
                <q-icon name="reviews" />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ t('adminPanel.opiniones') }}</q-item-label>
              </q-item-section>
              <q-item-section v-if="opinionesPendientes > 0" side>
                <q-badge color="primary" rounded :label="opinionesPendientes" />
              </q-item-section>
            </q-item>
            <q-item
              clickable
              v-ripple
              :active="seccionActual === 'mensajes'"
              @click="cambiarSeccion('mensajes')"
              class="menu-item"
            >
              <q-item-section avatar>
                <q-icon name="mail" />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ t('adminPanel.mensajes') }}</q-item-label>
              </q-item-section>
              <q-item-section v-if="mensajesSinLeer > 0" side>
                <q-badge color="primary" rounded :label="mensajesSinLeer" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>

      <!-- Contenido principal -->
      <div class="col-12 col-md-9">
        <!-- Sección Calendario -->
        <div v-if="seccionActual === 'calendario'">
          <!-- Controles principales -->
          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-8">
              <q-btn-group>
                <q-btn
                  :color="seleccionMultiple ? 'primary' : 'grey'"
                  @click="activarSeleccionMultiple"
                  label="Selección múltiple"
                  icon="checklist"
                />
                <q-btn
                  :color="!seleccionMultiple ? 'primary' : 'grey'"
                  @click="activarSeleccionUnica"
                  label="Selección única"
                  icon="event"
                />
                <q-btn
                  color="positive"
                  icon="save"
                  label="Guardar cambios"
                  @click="grabarSeleccion"
                  :disabled="fechasSeleccionadas.length === 0"
                  :loading="guardando"
                />
                <q-btn
                  color="negative"
                  icon="delete"
                  label="Eliminar selección"
                  @click="eliminarSeleccion"
                  :disabled="fechasSeleccionadas.length === 0"
                />
              </q-btn-group>
            </div>
            <div class="col-12 col-md-4">
              <q-input
                v-model="mesActual"
                type="text"
                label="Mes y año"
                @update:model-value="cambiarMes"
                filled
                :min="'2024-01'"
                :max="'2030-12'"
                mask="####-##"
                placeholder="YYYY-MM"
              />
            </div>
          </div>

          <!-- Leyenda -->
          <q-card class="q-mb-md">
            <q-card-section class="q-py-sm">
              <div class="row items-center q-gutter-md">
                <div class="text-caption text-weight-bold">Leyenda:</div>
                <div class="row items-center">
                  <q-icon name="square" color="blue" size="sm" />
                  <span class="q-ml-xs text-caption">Laborable</span>
                </div>
                <div class="row items-center">
                  <q-icon name="square" color="red" size="sm" />
                  <span class="q-ml-xs text-caption">Festivo</span>
                </div>
                <div class="row items-center">
                  <q-icon name="square" color="orange" size="sm" />
                  <span class="q-ml-xs text-caption">Especial</span>
                </div>
                <div class="row items-center">
                  <q-icon name="square" color="green" size="sm" />
                  <span class="q-ml-xs text-caption">Seleccionado</span>
                </div>
              </div>
            </q-card-section>
          </q-card>

          <!-- Calendario personalizado -->
          <q-card>
            <q-card-section>
              <!-- Encabezado del calendario -->
              <div class="row items-center justify-between q-mb-md">
                <div class="col-auto">
                  <q-btn icon="chevron_left" flat round @click="mesAnterior" color="primary" />
                </div>
                <div class="col text-center">
                  <div class="text-h6 text-weight-bold">{{ nombreMesActual }} {{ añoActual }}</div>
                </div>
                <div class="col-auto">
                  <q-btn icon="chevron_right" flat round @click="mesSiguiente" color="primary" />
                </div>
              </div>

              <!-- Días de la semana -->
              <div class="row q-mb-sm">
                <div
                  v-for="dia in diasSemana"
                  :key="dia"
                  class="col text-center text-weight-bold text-grey-7"
                >
                  {{ dia }}
                </div>
              </div>

              <!-- Días del mes -->
              <div class="calendario-grid">
                <div
                  v-for="(celda, index) in diasDelMes"
                  :key="index"
                  class="celda-dia"
                  :class="getClasesDia(celda)"
                  @click="seleccionarDia(celda)"
                >
                  <div v-if="celda" class="contenido-dia">
                    <div class="numero-dia">{{ celda.getDate() }}</div>
                    <div class="indicador-tipo" :class="getClaseTipoDia(celda)"></div>
                  </div>
                </div>
              </div>
            </q-card-section>
          </q-card>

          <!-- Panel de configuración -->
          <q-card v-if="fechasSeleccionadas.length > 0" class="q-mt-md">
            <q-card-section>
              <div class="text-h6">
                Configurar {{ fechasSeleccionadas.length }} día(s) seleccionado(s)
              </div>

              <div class="q-mb-md">
                <div class="text-subtitle2 q-mb-sm">Fechas seleccionadas:</div>
                <div class="q-gutter-sm">
                  <q-chip
                    v-for="fecha in fechasSeleccionadas"
                    :key="fecha"
                    color="primary"
                    text-color="white"
                    removable
                    @remove="removerFecha(fecha)"
                  >
                    {{ formatFechaDisplay(fecha) }}
                  </q-chip>
                </div>
              </div>

              <q-separator class="q-my-md" />

              <!-- Formulario de configuración -->
              <div class="row q-col-gutter-md">
                <div class="col-12 col-md-6">
                  <q-select
                    v-model="configuracion.tipoDia"
                    :options="opcionesTipoDia"
                    label="Tipo de día *"
                    filled
                    emit-value
                    map-options
                    :rules="[(val) => !!val || 'Campo obligatorio']"
                  />
                </div>

                <!-- SELECTOR DE HORARIOS MÚLTIPLE -->
                <div class="col-12 col-md-6">
                  <q-select
                    v-model="configuracion.horariosSeleccionados"
                    :options="todosLosHorarios"
                    label="Horarios"
                    filled
                    multiple
                    use-chips
                    stack-label
                    clearable
                    placeholder="Selecciona horarios"
                  />
                </div>
              </div>

              <!-- Vista previa de horarios seleccionados -->
              <div v-if="configuracion.horariosSeleccionados.length > 0" class="q-mt-md">
                <div class="text-subtitle2 q-mb-sm">Horarios seleccionados:</div>
                <div class="q-gutter-sm">
                  <q-chip
                    v-for="horario in configuracion.horariosSeleccionados"
                    :key="horario"
                    color="secondary"
                    text-color="white"
                    removable
                    @remove="removerHorario(horario)"
                  >
                    {{ horario }}
                  </q-chip>
                </div>
              </div>

              <!-- Botones de acción -->
              <div class="row q-gutter-sm q-mt-lg">
                <q-btn
                  label="Aplicar configuración"
                  color="primary"
                  @click="aplicarConfiguracion"
                  class="col"
                  :disabled="!configuracion.tipoDia"
                />
                <q-btn
                  label="Limpiar selección"
                  color="grey"
                  @click="limpiarSeleccion"
                  class="col"
                  outline
                />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Sección Cursos -->
        <div v-if="seccionActual === 'cursos'">
          <AdminCursos />
        </div>

        <!-- Sección Clases Particulares -->
        <div v-if="seccionActual === 'particulares'">
          <div class="row items-center justify-between q-mb-md">
            <div class="text-h4">Gestión de Clases Particulares</div>
            <q-chip color="primary" text-color="white" icon="event">
              {{ reservasActivas.length }} reserva(s) activa(s)
            </q-chip>
          </div>

          <!-- Filtros -->
          <q-card class="q-mb-md">
            <q-card-section class="row q-col-gutter-md">
              <div class="col-12 col-md-4">
                <q-input
                  v-model="filtroReservas.userId"
                  label="Buscar por nombre o email"
                  filled
                  dense
                  clearable
                >
                  <template v-slot:prepend>
                    <q-icon name="search" />
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-md-3">
                <q-select
                  v-model="filtroReservas.tipo"
                  :options="['Todos', 'Individual', 'Grupal', 'Conversación']"
                  label="Tipo de clase"
                  filled
                  dense
                />
              </div>
              <div class="col-12 col-md-3">
                <q-input
                  v-model="filtroReservas.fechaDesde"
                  label="Fecha desde"
                  type="date"
                  filled
                  dense
                />
              </div>
              <div class="col-12 col-md-2 flex items-center">
                <q-btn
                  color="primary"
                  icon="refresh"
                  label="Recargar"
                  @click="cargarReservas"
                  unelevated
                  class="full-width"
                />
              </div>
            </q-card-section>
          </q-card>

          <!-- Estado vacío -->
          <q-card v-if="reservasActivas.length === 0" flat bordered class="q-pa-lg text-center">
            <q-icon name="event_busy" size="64px" color="grey-5" />
            <div class="text-h6 text-grey-7 q-mt-md">No hay reservas activas</div>
            <div class="text-body2 text-grey-6">
              Las reservas futuras aparecerán aquí automáticamente
            </div>
          </q-card>

          <!-- Lista de reservas -->
          <q-list v-else bordered separator class="rounded-borders">
            <q-item
              v-for="(reserva, index) in reservasFiltradas"
              :key="reserva.id ?? `reserva-${index}`"
              class="q-pa-md"
            >
              <q-item-section avatar>
                <q-avatar :color="getColorTipo(reserva.tipo)" text-color="white" icon="person" />
              </q-item-section>

              <q-item-section>
                <q-item-label class="text-weight-bold">
                  {{ formatFechaReserva(reserva.fecha) }} - {{ reserva.hora }}
                </q-item-label>
                <q-item-label caption>
                  <q-chip size="sm" color="primary" text-color="white" dense>
                    {{ alumnos[reserva.user_id]?.nombre || truncarUserId(reserva.user_id) }}
                    <q-tooltip>{{ alumnos[reserva.user_id]?.email || reserva.user_id }}</q-tooltip>
                  </q-chip>
                  <q-chip
                    size="sm"
                    :color="getColorTipo(reserva.tipo)"
                    text-color="white"
                    dense
                    class="q-ml-xs"
                  >
                    {{ reserva.tipo || 'Sin tipo' }}
                  </q-chip>
                  <q-chip
                    v-if="reserva.precio"
                    size="sm"
                    color="green"
                    text-color="white"
                    dense
                    class="q-ml-xs"
                  >
                    {{ reserva.precio }}€
                  </q-chip>
                </q-item-label>
                <q-item-label v-if="reserva.stripe_payment_intent" caption class="q-mt-xs">
                  <q-icon name="payment" size="xs" />
                  Pago: {{ truncarStripeId(reserva.stripe_payment_intent) }}
                </q-item-label>
              </q-item-section>

              <q-item-section side>
                <div class="row q-gutter-sm">
                  <q-btn
                    flat
                    round
                    dense
                    icon="visibility"
                    color="primary"
                    @click="verDetalleReservaCompleto(reserva)"
                  >
                    <q-tooltip>Ver Ficha Alumno</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    round
                    dense
                    icon="edit"
                    color="orange"
                    @click="editarReserva(reserva)"
                  >
                    <q-tooltip>Editar</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    round
                    dense
                    icon="delete"
                    color="negative"
                    @click="eliminarReserva(reserva.id || 0)"
                  >
                    <q-tooltip>Eliminar</q-tooltip>
                  </q-btn>
                </div>
              </q-item-section>
            </q-item>
          </q-list>

          <!-- Paginación -->
          <div v-if="reservasActivas.length > 0" class="q-mt-md flex flex-center">
            <q-pagination
              v-model="paginaActual"
              :max="totalPaginas"
              :max-pages="7"
              direction-links
              boundary-links
              color="primary"
            />
          </div>
        </div>

        <!-- Dialog detalle reserva -->
        <q-dialog v-model="dialogDetalleReserva">
          <q-card style="min-width: 600px; max-width: 90vw">
            <q-card-section class="bg-primary text-white row items-center">
              <div class="text-h6">Ficha del Alumno</div>
              <q-space />
              <q-btn icon="close" flat round dense v-close-popup />
            </q-card-section>

            <q-card-section v-if="datosAlumnoDetalle" class="q-pa-md">
              <div class="row q-col-gutter-md">
                <div class="col-12 col-md-6">
                  <div class="text-subtitle2 text-primary q-mb-sm">Información Básica</div>
                  <q-list dense>
                    <q-item class="q-px-none">
                      <q-item-section avatar style="min-width: 30px"
                        ><q-icon name="badge" color="grey-7"
                      /></q-item-section>
                      <q-item-section>
                        <q-item-label caption>Nombre</q-item-label>
                        <q-item-label class="text-weight-bold"
                          >{{ datosAlumnoDetalle.nombre }}
                          {{ datosAlumnoDetalle.apellido1 }}</q-item-label
                        >
                      </q-item-section>
                    </q-item>
                    <q-item class="q-px-none">
                      <q-item-section avatar style="min-width: 30px"
                        ><q-icon name="email" color="grey-7"
                      /></q-item-section>
                      <q-item-section>
                        <q-item-label caption>Email</q-item-label>
                        <q-item-label>{{ datosAlumnoDetalle.email }}</q-item-label>
                      </q-item-section>
                    </q-item>
                    <q-item class="q-px-none">
                      <q-item-section avatar style="min-width: 30px"
                        ><q-icon name="phone" color="grey-7"
                      /></q-item-section>
                      <q-item-section>
                        <q-item-label caption>Teléfono</q-item-label>
                        <q-item-label>{{
                          datosAlumnoDetalle.telefono || 'No indicado'
                        }}</q-item-label>
                      </q-item-section>
                    </q-item>
                    <q-item class="q-px-none">
                      <q-item-section avatar style="min-width: 30px"
                        ><q-icon name="translate" color="grey-7"
                      /></q-item-section>
                      <q-item-section>
                        <q-item-label caption>Idioma Nativo</q-item-label>
                        <q-item-label>{{ datosAlumnoDetalle.idioma_nativo || '-' }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </div>

                <div class="col-12 col-md-6">
                  <div class="text-subtitle2 text-primary q-mb-sm">Perfil de Estudiante</div>
                  <q-card flat bordered class="bg-grey-1">
                    <q-card-section>
                      <div class="row items-center justify-between q-mb-sm">
                        <span class="text-grey-8">Nivel Estimado:</span>
                        <q-badge color="secondary" text-color="white" class="text-subtitle2">{{
                          datosAlumnoDetalle.nivel_estimado || '?'
                        }}</q-badge>
                      </div>
                      <div class="row items-center justify-between">
                        <span class="text-grey-8">¿Ha estudiado antes?:</span>
                        <span class="text-weight-bold">{{
                          datosAlumnoDetalle.ha_estudiado_antes ? 'SÍ' : 'NO'
                        }}</span>
                      </div>
                      <div
                        v-if="datosAlumnoDetalle.detalles_estudio_previo"
                        class="q-mt-sm text-caption text-grey-8 bg-white q-pa-sm rounded-borders"
                      >
                        "{{ datosAlumnoDetalle.detalles_estudio_previo }}"
                      </div>
                    </q-card-section>
                  </q-card>
                </div>

                <div class="col-12">
                  <q-separator class="q-my-sm" />
                  <div class="text-subtitle2 text-primary q-mb-xs">Intereses</div>
                  <div class="q-gutter-xs q-mt-xs">
                    <q-chip
                      v-for="tag in datosAlumnoDetalle.intereses"
                      :key="tag"
                      color="deep-purple-1"
                      text-color="deep-purple-9"
                      icon="check"
                      >{{ tag }}</q-chip
                    >
                    <span v-if="!datosAlumnoDetalle.intereses?.length" class="text-italic text-grey"
                      >Sin intereses seleccionados</span
                    >
                  </div>

                  <div class="q-mt-md">
                    <div class="text-subtitle2 text-primary q-mb-xs">Objetivos con el Español</div>
                    <div class="bg-blue-grey-1 q-pa-md rounded-borders text-body2 text-blue-grey-9">
                      {{ datosAlumnoDetalle.uso_espanol || 'No especificado por el alumno.' }}
                    </div>
                  </div>
                </div>
              </div>
            </q-card-section>

            <q-card-section v-else class="text-center q-pa-xl">
              <q-spinner-dots color="primary" size="3em" />
              <div class="text-grey q-mt-sm">Cargando perfil del alumno...</div>
            </q-card-section>
          </q-card>
        </q-dialog>

        <!-- Dialog editar reserva -->
        <q-dialog v-model="dialogEditarReserva" persistent>
          <q-card style="min-width: 500px">
            <q-card-section>
              <div class="text-h6">Editar Reserva</div>
            </q-card-section>

            <q-separator />

            <q-card-section>
              <div class="q-gutter-md">
                <q-input
                  v-model="reservaFormulario.user_id"
                  label="User ID"
                  filled
                  dense
                  readonly
                />
                <q-input v-model="reservaFormulario.fecha" label="Fecha" type="date" filled dense />
                <q-input v-model="reservaFormulario.hora" label="Hora" type="time" filled dense />
                <q-select
                  v-model="reservaFormulario.tipo"
                  :options="['Individual', 'Grupal', 'Conversación']"
                  label="Tipo de clase"
                  filled
                  dense
                />
              </div>
            </q-card-section>

            <q-separator />

            <q-card-actions align="right">
              <q-btn flat label="Cancelar" color="grey" @click="cerrarDialogEditar" />
              <q-btn
                label="Guardar"
                color="primary"
                @click="guardarReserva"
                :loading="guardandoReserva"
                unelevated
              />
            </q-card-actions>
          </q-card>
        </q-dialog>

        <!-- Sección Materiales Didácticos -->
        <div v-if="seccionActual === 'materiales'">
          <div class="row items-center justify-between q-mb-md">
            <div class="text-h4">Gestión de Materiales y Cuadernos</div>
            <q-btn
              color="primary"
              icon="add"
              label="Nuevo Material"
              @click="abrirDialogMaterial"
              unelevated
            />
          </div>

          <!-- Lista de Materiales -->
          <q-card v-if="materiales.length === 0" flat bordered class="q-pa-lg text-center">
            <q-icon name="menu_book" size="64px" color="grey-5" />
            <div class="text-h6 text-grey-7 q-mt-md">No hay materiales todavía</div>
          </q-card>

          <div class="row q-col-gutter-md" v-else>
            <div class="col-12 col-md-4" v-for="(mat, index) in materiales" :key="mat.id || index">
              <q-card>
                <q-img
                  :src="
                    mat.imagen_portada || 'https://via.placeholder.com/300x200?text=Sin+Portada'
                  "
                  height="200px"
                />
                <q-card-section>
                  <div class="text-h6">{{ mat.titulo }}</div>
                  <div class="text-subtitle2 text-primary">{{ mat.precio }}€</div>
                  <div class="text-caption text-grey ellipsis-2-lines">
                    {{ mat.descripcion_breve }}
                  </div>
                </q-card-section>
                <q-card-actions align="right" class="q-px-md q-pb-md">
                  <q-chip :color="mat.visible ? 'positive' : 'grey'" text-color="white" size="sm">
                    {{ mat.visible ? 'Visible' : 'Oculto' }}
                  </q-chip>
                  <q-space />
                  <q-btn flat round color="primary" icon="edit" @click="editarMaterial(mat)" />
                  <q-btn
                    flat
                    round
                    color="negative"
                    icon="delete"
                    @click="eliminarMaterial(mat.id || 0)"
                  />
                </q-card-actions>
              </q-card>
            </div>
          </div>

          <!-- Dialog para Crear/Editar Material -->
          <q-dialog v-model="dialogMaterial" persistent>
            <q-card style="min-width: 800px; max-width: 90vw">
              <q-card-section class="row items-center bg-primary text-white">
                <div class="text-h6">{{ materialForm.id ? 'Editar' : 'Nuevo' }} Material</div>
                <q-space />
                <q-btn icon="close" flat round dense v-close-popup />
              </q-card-section>

              <q-card-section class="scroll" style="max-height: 75vh">
                <div class="row q-col-gutter-md">
                  <!-- CONFIGURACIÓN GENERAL -->
                  <div class="col-12">
                    <div class="text-subtitle1 text-weight-bold text-grey-8 q-mb-sm">
                      <q-icon name="settings" class="q-mr-sm" /> Configuración General
                    </div>
                  </div>

                  <div class="col-12 col-md-6">
                    <q-input
                      v-model.number="materialForm.precio"
                      label="Precio (€) *"
                      type="number"
                      filled
                      dense
                    />
                  </div>
                  <div class="col-12 col-md-6 flex items-center">
                    <q-toggle
                      v-model="materialForm.visible"
                      label="Visible en web"
                      color="positive"
                    />
                  </div>

                  <!-- TEXTOS EN ESPAÑOL -->
                  <div class="col-12">
                    <q-separator class="q-my-md" />
                    <div class="text-subtitle1 text-weight-bold text-primary q-mb-sm">
                      🇪🇸 Textos en Español
                    </div>
                  </div>

                  <div class="col-12 col-md-12">
                    <q-input
                      v-model="materialForm.titulo"
                      label="Título del cuaderno *"
                      filled
                      dense
                    />
                  </div>
                  <div class="col-12">
                    <q-input
                      v-model="materialForm.descripcion_breve"
                      label="Descripción Breve (Para la tarjeta)"
                      filled
                      dense
                    />
                  </div>
                  <div class="col-12">
                    <q-input
                      v-model="materialForm.descripcion_larga"
                      label="Descripción Larga (Para la ficha)"
                      type="textarea"
                      rows="4"
                      filled
                      dense
                    />
                  </div>

                  <!-- TEXTOS EN INGLÉS -->
                  <div class="col-12">
                    <q-separator class="q-my-md" />
                    <div class="text-subtitle1 text-weight-bold text-red-8 q-mb-sm">
                      🇬🇧 Textos en Inglés (Opcional)
                    </div>
                  </div>

                  <div class="col-12 col-md-12">
                    <q-input
                      v-model="materialForm.titulo_en"
                      label="Título (Inglés)"
                      filled
                      dense
                    />
                  </div>
                  <div class="col-12">
                    <q-input
                      v-model="materialForm.descripcion_breve_en"
                      label="Descripción Breve (Inglés)"
                      filled
                      dense
                    />
                  </div>
                  <div class="col-12">
                    <q-input
                      v-model="materialForm.descripcion_larga_en"
                      label="Descripción Larga (Inglés)"
                      type="textarea"
                      rows="4"
                      filled
                      dense
                    />
                  </div>

                  <!-- ARCHIVOS Y MULTIMEDIA -->
                  <div class="col-12">
                    <q-separator class="q-my-md" />
                    <div class="text-subtitle1 text-weight-bold text-grey-8 q-mb-sm">
                      <q-icon name="folder_zip" class="q-mr-sm" /> Archivos y Multimedia
                    </div>
                  </div>

                  <div class="col-12 col-md-12">
                    <q-input
                      v-model="materialForm.youtube_url"
                      label="URL de YouTube (Opcional)"
                      placeholder="https://youtube.com/watch?v=..."
                      filled
                      dense
                    >
                      <template v-slot:prepend
                        ><q-icon name="ondemand_video" color="red"
                      /></template>
                    </q-input>
                  </div>

                  <!-- 1. IMAGEN PORTADA -->
                  <div class="col-12 col-md-6">
                    <div class="text-subtitle2 text-grey-8 q-mb-xs">
                      1. Subir Imagen Portada (JPG/PNG)
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      @change="onPortadaChange"
                      class="full-width q-pa-sm bg-grey-2"
                      style="border: 1px solid #ccc; border-radius: 4px; cursor: pointer"
                    />
                    <div
                      v-if="materialForm.imagen_portada"
                      class="text-caption text-positive q-mt-xs text-weight-bold"
                    >
                      <q-icon name="check_circle" size="sm" class="q-mr-xs" /> Ya tiene imagen
                      guardada
                    </div>
                  </div>

                  <!-- 2. ARCHIVO PDF -->
                  <div class="col-12 col-md-6">
                    <div class="text-subtitle2 text-grey-8 q-mb-xs">2. Subir Archivo PDF</div>
                    <input
                      type="file"
                      accept=".pdf"
                      @change="onPdfChange"
                      class="full-width q-pa-sm bg-grey-2"
                      style="border: 1px solid #ccc; border-radius: 4px; cursor: pointer"
                    />W
                    <div
                      v-if="materialForm.archivo_pdf"
                      class="text-caption text-positive q-mt-xs text-weight-bold"
                    >
                      <q-icon name="check_circle" size="sm" class="q-mr-xs" /> Ya tiene PDF guardado
                    </div>
                  </div>
                </div>
              </q-card-section>
              <q-separator />
              <q-card-actions align="right" class="q-pa-md">
                <q-btn flat label="Cancelar" color="grey" v-close-popup />
                <q-btn
                  label="Guardar Material"
                  color="primary"
                  @click="guardarMaterial"
                  :loading="guardandoMaterial"
                  unelevated
                />
              </q-card-actions>
            </q-card>
          </q-dialog>
        </div>

        <!-- Sección Opiniones -->
        <div v-if="seccionActual === 'opiniones'">
          <AdminOpiniones @pendientes="(n) => (opinionesPendientes = n)" />
        </div>

        <!-- Sección Mensajes de contacto -->
        <div v-if="seccionActual === 'mensajes'">
          <AdminMensajes @sin-leer="(n) => (mensajesSinLeer = n)" />
        </div>

        <!-- Sección Tarjetas -->
        <div v-if="seccionActual === 'tarjetas'">
          <q-card>
            <q-card-section>
              <div class="text-h4 q-mb-md">Tarjetas</div>
              <div class="text-body1">
                Esta sección está en desarrollo. Aquí podrás gestionar los cursos y tarjetas del
                sistema.
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Sección Noticias -->
        <div v-if="seccionActual === 'noticias'">
          <q-card>
            <q-card-section>
              <div class="text-h4 q-mb-md">Noticias</div>
              <div class="text-body1">
                Esta sección está en desarrollo. Aquí podrás gestionar las noticias del sistema.
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useQuasar } from 'quasar';
import { supabase } from 'src/supabaseClient';
import { hoyMadridISO } from 'src/utils/zonaHoraria';
import type { User } from '@supabase/supabase-js';
import AdminOpiniones from 'src/components/admin/AdminOpiniones.vue';
import AdminCursos from 'src/components/admin/AdminCursos.vue';
import AdminMensajes from 'src/components/admin/AdminMensajes.vue';
import { useI18n } from 'vue-i18n';

// Interfaces

const materiales = ref<MaterialDidactico[]>([]);
const dialogMaterial = ref(false);
const guardandoMaterial = ref(false);
const archivoPortada = ref<File | null>(null);
const archivoPdf = ref<File | null>(null);

interface MaterialDidactico {
  id?: number;
  titulo: string;
  titulo_en?: string;
  descripcion_breve: string;
  descripcion_breve_en?: string;
  descripcion_larga: string;
  descripcion_larga_en?: string;
  youtube_url: string;
  imagen_portada: string;
  archivo_pdf: string;
  precio: number;
  visible: boolean;
}

const materialForm = ref<MaterialDidactico>({
  titulo: '',
  titulo_en: '',
  descripcion_breve: '',
  descripcion_breve_en: '',
  descripcion_larga: '',
  descripcion_larga_en: '',
  youtube_url: '',
  imagen_portada: '',
  archivo_pdf: '',
  precio: 0,
  visible: false,
});

const onPortadaChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target && target.files && target.files.length > 0) {
    archivoPortada.value = target.files[0] || null;
  } else {
    archivoPortada.value = null;
  }
};

const onPdfChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target && target.files && target.files.length > 0) {
    archivoPdf.value = target.files[0] || null;
  } else {
    archivoPdf.value = null;
  }
};

interface PerfilUsuarioCompleto {
  user_id: string;
  nombre: string;
  apellido1: string;
  email: string;
  telefono?: string;
  idioma_nativo?: string;
  nivel_estimado?: string;
  ha_estudiado_antes?: boolean;
  detalles_estudio_previo?: string;
  intereses?: string[];
  uso_espanol?: string;
}

interface PerfilUsuario {
  user_id: string;
  nombre: string;
  apellido1: string;
  email: string;
}

interface EntradaCalendario {
  id?: number;
  tipo_dia: string;
  horario: string | null;
  fecha: string;
  fecha_text: string;
  created_at?: string;
  updated_at?: string;
}

interface Configuracion {
  tipoDia: string;
  horariosSeleccionados: string[];
}

interface OpcionTipoDia {
  label: string;
  value: string;
}

// ⬇️ Interface CursoGrupal con nuevos campos para tarjeta/promo/precio
interface Reserva {
  id?: number;
  user_id: string;
  fecha: string;
  hora: string;
  stripe_payment_intent?: string;
  precio?: number;
  tipo?: string;
  created_at?: string;
}

const $q = useQuasar();

// Estado de la aplicación
const seccionActual = ref<string>('calendario');
const user = ref<User | null>(null);
const seleccionMultiple = ref<boolean>(true);
const guardando = ref<boolean>(false);
const mesActual = ref<string>(hoyMadridISO().slice(0, 7));
const fechasSeleccionadas = ref<string[]>([]);
const datosCalendario = ref<EntradaCalendario[]>([]);
const cargandoConfiguracion = ref<boolean>(false);

const reservasActivas = ref<Reserva[]>([]);
const alumnos = ref<Record<string, { nombre: string; email: string }>>({});
const dialogEditarReserva = ref(false);
const guardandoReserva = ref(false);
const paginaActual = ref(1);
const itemsPorPagina = 10;
const dialogDetalleReserva = ref(false);
const datosAlumnoDetalle = ref<PerfilUsuarioCompleto | null>(null);

const verDetalleReservaCompleto = async (reserva: Reserva) => {
  dialogDetalleReserva.value = true;
  datosAlumnoDetalle.value = null;

  try {
    const { data, error } = await supabase
      .from('datos_usuarios')
      .select('*')
      .eq('user_id', reserva.user_id)
      .single();

    if (error) throw error;

    datosAlumnoDetalle.value = data;
  } catch (e) {
    console.error(e);
    $q.notify({ type: 'negative', message: 'No se encontró el perfil de este alumno.' });
    dialogDetalleReserva.value = false;
  }
};

const filtroReservas = ref({
  userId: '',
  tipo: 'Todos',
  fechaDesde: hoyMadridISO(),
});

const reservaFormulario = ref<Reserva>({
  user_id: '',
  fecha: '',
  hora: '',
  tipo: '',
  precio: 0,
  stripe_payment_intent: '',
});

// Configuración
const configuracion = ref<Configuracion>({
  tipoDia: '',
  horariosSeleccionados: [],
});

// Opciones
const opcionesTipoDia: OpcionTipoDia[] = [
  { label: 'Laborable', value: 'laborable' },
  { label: 'Festivo', value: 'festivo' },
  { label: 'Especial', value: 'especial' },
];

// Horarios predefinidos
const todosLosHorarios = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
];

// Constantes
const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// Computed
const fechaActual = computed(() => new Date(mesActual.value + '-01'));
const nombreMesActual = computed(() => {
  return fechaActual.value.toLocaleDateString('es-ES', { month: 'long' });
});
const añoActual = computed(() => fechaActual.value.getFullYear());

const diasDelMes = computed(() => {
  const year = fechaActual.value.getFullYear();
  const month = fechaActual.value.getMonth();

  const primerDia = new Date(year, month, 1);
  const ultimoDia = new Date(year, month + 1, 0);

  const diasMesAnterior = primerDia.getDay() === 0 ? 6 : primerDia.getDay() - 1;

  const dias: (Date | null)[] = [];

  for (let i = 0; i < diasMesAnterior; i++) {
    dias.push(null);
  }

  for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
    dias.push(new Date(year, month, dia));
  }

  return dias;
});

// Navegación entre secciones
const cambiarSeccion = (seccion: string): void => {
  seccionActual.value = seccion;
};

// Avisos del menú: opiniones por publicar y mensajes de contacto sin leer
const { t } = useI18n();
const opinionesPendientes = ref(0);
const mensajesSinLeer = ref(0);
const cargarAvisosMenu = async (): Promise<void> => {
  const [opiniones, mensajes] = await Promise.all([
    supabase
      .from('opiniones_verificadas')
      .select('id', { count: 'exact', head: true })
      .or('verified.is.null,verified.eq.false'),
    supabase
      .from('mensajes_contacto')
      .select('id', { count: 'exact', head: true })
      .or('leido.is.null,leido.eq.false'),
  ]);
  opinionesPendientes.value = opiniones.count ?? 0;
  mensajesSinLeer.value = mensajes.count ?? 0;
};

// Funciones del calendario
const mesAnterior = (): void => {
  const [y = 2024, m = 1] = mesActual.value.split('-').map(Number);
  const anterior = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
  if (anterior >= '2024-01') {
    mesActual.value = anterior;
  }
};

const mesSiguiente = (): void => {
  const fecha = new Date(mesActual.value + '-01');
  fecha.setMonth(fecha.getMonth() + 1);

  const year = fecha.getFullYear();
  const month = fecha.getMonth() + 1;
  const mesStr = `${year}-${month.toString().padStart(2, '0')}`;
  if (mesStr <= '2030-12') {
    mesActual.value = mesStr;
  } else {
    $q.notify({
      type: 'warning',
      message: 'Has alcanzado el límite máximo (Diciembre 2030)',
      timeout: 2000,
    });
  }
};

const cambiarMes = (nuevoMes: string | number | null): void => {
  if (!nuevoMes || typeof nuevoMes !== 'string') return;
  if (!/^\d{4}-\d{2}$/.test(nuevoMes)) return;
  if (nuevoMes >= '2024-01' && nuevoMes <= '2030-12') {
    mesActual.value = nuevoMes;
  } else {
    $q.notify({
      type: 'warning',
      message: 'El mes debe estar entre Enero 2024 y Diciembre 2030',
      timeout: 2000,
    });
  }
};

// Selección de días
const seleccionarDia = (fecha: Date | null): void => {
  if (!fecha) return;

  // FIX: Usar formato local en vez de toISOString para evitar cambio de zona horaria
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  const fechaStr = `${year}-${month}-${day}`;

  if (seleccionMultiple.value) {
    const index = fechasSeleccionadas.value.indexOf(fechaStr);
    if (index > -1) {
      fechasSeleccionadas.value.splice(index, 1);
    } else {
      fechasSeleccionadas.value.push(fechaStr);
    }
  } else {
    fechasSeleccionadas.value = [fechaStr];
  }

  void cargarConfiguracionAutomatica();
};

const cargarConfiguracionAutomatica = async (): Promise<void> => {
  if (fechasSeleccionadas.value.length === 0) {
    limpiarSeleccion();
    return;
  }

  cargandoConfiguracion.value = true;

  if (fechasSeleccionadas.value.length === 1) {
    const fechaStr = fechasSeleccionadas.value[0];
    if (!fechaStr) {
      cargandoConfiguracion.value = false;
      return;
    }

    const entradaExistente = datosCalendario.value.find((item) => item.fecha === fechaStr);

    if (entradaExistente) {
      configuracion.value.tipoDia = entradaExistente.tipo_dia;

      if (entradaExistente.horario) {
        try {
          if (typeof entradaExistente.horario === 'string') {
            const horariosStr = entradaExistente.horario.replace(/[{}]/g, '');
            configuracion.value.horariosSeleccionados = horariosStr
              .split(',')
              .map((h) => h.trim().replace(/"/g, ''))
              .filter((h) => h.length > 0);
          } else if (Array.isArray(entradaExistente.horario)) {
            // Si viene como array directamente de Supabase
            configuracion.value.horariosSeleccionados = [...entradaExistente.horario];
          } else {
            configuracion.value.horariosSeleccionados = [];
          }
          console.log(
            '✅ Horarios cargados para',
            fechaStr,
            '(',
            entradaExistente.tipo_dia,
            '):',
            configuracion.value.horariosSeleccionados,
          );
        } catch (e) {
          console.error('❌ Error parseando horarios:', e);
          configuracion.value.horariosSeleccionados = [];
        }
      } else {
        console.log('⚠️ Día sin horarios:', fechaStr, entradaExistente.tipo_dia);
        configuracion.value.horariosSeleccionados = [];
      }
    } else {
      configuracion.value.tipoDia = 'laborable';
      configuracion.value.horariosSeleccionados = [...todosLosHorarios];
    }
  } else {
    configuracion.value.tipoDia = 'laborable';
    configuracion.value.horariosSeleccionados = [...todosLosHorarios];
  }

  await nextTick();
  cargandoConfiguracion.value = false;
};

// Clases CSS
const getClasesDia = (fecha: Date | null): string => {
  if (!fecha) return 'dia-vacio';

  const clases = ['dia-calendario'];

  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  const fechaStr = `${year}-${month}-${day}`;

  const hoy = new Date();
  const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

  if (fechaStr === hoyStr) {
    clases.push('dia-hoy');
  }

  if (fechasSeleccionadas.value.includes(fechaStr)) {
    clases.push('dia-seleccionado');
  }

  return clases.join(' ');
};

const getClaseTipoDia = (fecha: Date): string => {
  // FIX: Mismo formato local
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  const fechaStr = `${year}-${month}-${day}`;

  const entrada = datosCalendario.value.find((item) => item.fecha === fechaStr);

  if (!entrada) return '';

  switch (entrada.tipo_dia?.toLowerCase()) {
    case 'laborable':
      return 'tipo-laborable';
    case 'festivo':
      return 'tipo-festivo';
    case 'especial':
      return 'tipo-especial';
    default:
      return '';
  }
};

// Funciones auxiliares
const activarSeleccionMultiple = (): void => {
  seleccionMultiple.value = true;
};

const activarSeleccionUnica = (): void => {
  seleccionMultiple.value = false;
  if (fechasSeleccionadas.value.length > 1) {
    fechasSeleccionadas.value = fechasSeleccionadas.value.slice(0, 1);
  }
};

const removerFecha = (fecha: string): void => {
  fechasSeleccionadas.value = fechasSeleccionadas.value.filter((f) => f !== fecha);
};

const removerHorario = (horario: string): void => {
  configuracion.value.horariosSeleccionados = configuracion.value.horariosSeleccionados.filter(
    (h) => h !== horario,
  );
};

const formatFechaDisplay = (fecha: string): string => {
  return new Date(fecha).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const aplicarConfiguracion = (): void => {
  $q.notify({
    type: 'info',
    message: `Configuración aplicada a ${fechasSeleccionadas.value.length} día(s) - Guarda los cambios para aplicar en la base de datos`,
  });
};

const limpiarSeleccion = (): void => {
  fechasSeleccionadas.value = [];
  configuracion.value = {
    tipoDia: '',
    horariosSeleccionados: [],
  };
};

// Funciones Supabase
const grabarSeleccion = async (): Promise<void> => {
  guardando.value = true;
  try {
    if (!fechasSeleccionadas.value || fechasSeleccionadas.value.length === 0) {
      throw new Error('No hay fechas seleccionadas');
    }

    if (!configuracion.value.tipoDia) {
      throw new Error('El tipo de día es obligatorio');
    }

    const resultados = [];

    for (const fecha of fechasSeleccionadas.value) {
      if (!fecha || typeof fecha !== 'string') continue;

      const { data: existingData, error: selectError } = await supabase
        .from('Calendario')
        .select('id')
        .eq('fecha', fecha)
        .maybeSingle();

      if (selectError) throw selectError;

      const horariosArray =
        configuracion.value.horariosSeleccionados.length > 0
          ? `{${configuracion.value.horariosSeleccionados.map((h) => `"${h}"`).join(',')}}`
          : null;

      const datosParaGuardar = {
        fecha: fecha,
        fecha_text: formatFechaDisplay(fecha),
        tipo_dia: configuracion.value.tipoDia,
        horario: horariosArray,
        updated_at: new Date().toISOString(),
      };

      let resultado;
      if (existingData && existingData.id) {
        resultado = await supabase
          .from('Calendario')
          .update(datosParaGuardar)
          .eq('id', existingData.id);
      } else {
        resultado = await supabase.from('Calendario').insert([
          {
            ...datosParaGuardar,
            created_at: new Date().toISOString(),
          },
        ]);
      }

      if (resultado.error) throw resultado.error;
      resultados.push(resultado);
    }

    $q.notify({
      type: 'positive',
      message: `${fechasSeleccionadas.value.length} día(s) guardado(s) correctamente en Supabase`,
      timeout: 3000,
    });

    await cargarDatosCalendario();
    limpiarSeleccion();
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido al guardar';
    $q.notify({
      type: 'negative',
      message: `Error al guardar: ${errorMessage}`,
      timeout: 5000,
    });
  } finally {
    guardando.value = false;
  }
};

const eliminarSeleccion = (): void => {
  try {
    if (!fechasSeleccionadas.value || fechasSeleccionadas.value.length === 0) {
      throw new Error('No hay fechas seleccionadas');
    }

    const fechasValidas = fechasSeleccionadas.value.filter(
      (fecha) => fecha && typeof fecha === 'string' && fecha.length > 0,
    );

    if (fechasValidas.length === 0) {
      throw new Error('No hay fechas válidas para eliminar');
    }

    $q.dialog({
      title: 'Confirmar eliminación',
      message: `¿Estás seguro de que quieres eliminar ${fechasValidas.length} día(s) del calendario?`,
      cancel: true,
      persistent: true,
    }).onOk(() => {
      void (async () => {
        try {
          const { error } = await supabase.from('Calendario').delete().in('fecha', fechasValidas);
          if (error) throw error;

          $q.notify({
            type: 'positive',
            message: `${fechasValidas.length} día(s) eliminado(s) correctamente`,
            timeout: 3000,
          });

          await cargarDatosCalendario();
          limpiarSeleccion();
        } catch (innerError: unknown) {
          const errorMessage =
            innerError instanceof Error ? innerError.message : 'Error desconocido al eliminar';
          $q.notify({
            type: 'negative',
            message: `Error al eliminar: ${errorMessage}`,
            timeout: 5000,
          });
        }
      })();
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    $q.notify({
      type: 'negative',
      message: `Error al eliminar: ${errorMessage}`,
      timeout: 3000,
    });
  }
};

// Cargar datos calendario de Supabase OK
const cargarDatosCalendario = async (): Promise<void> => {
  try {
    const { data, error } = await supabase
      .from('Calendario')
      .select('*')
      .order('fecha', { ascending: true });

    if (error) throw error;

    datosCalendario.value = data || [];
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Error desconocido al cargar datos';
    $q.notify({
      type: 'negative',
      message: `Error al cargar los datos del calendario: ${errorMessage}`,
    });
  }
};

// Cargar usuario actual OK
const cargarUsuario = async (): Promise<void> => {
  try {
    const {
      data: { user: userData },
    } = await supabase.auth.getUser();
    user.value = userData;
    console.log('Usuario cargado:', user.value);
  } catch {
    // noop
  }
};

// Inicialización
let subscription: ReturnType<typeof supabase.channel> | null = null;

// Funciones para gestionar cursos grupales
// --- FUNCIONES PARA MATERIALES DIDÁCTICOS ---
const cargarMateriales = async () => {
  try {
    const { data, error } = await supabase
      .from('materiales_didacticos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    materiales.value = data || [];
  } catch (error) {
    console.error('Error al cargar materiales en admin:', error);
  }
};

const abrirDialogMaterial = () => {
  materialForm.value = {
    titulo: '',
    titulo_en: '',
    descripcion_breve: '',
    descripcion_breve_en: '',
    descripcion_larga: '',
    descripcion_larga_en: '',
    youtube_url: '',
    imagen_portada: '',
    archivo_pdf: '',
    precio: 0,
    visible: false,
  };
  archivoPortada.value = null;
  archivoPdf.value = null;
  dialogMaterial.value = true;
};

const editarMaterial = (mat: MaterialDidactico) => {
  materialForm.value = { ...mat };
  archivoPortada.value = null;
  archivoPdf.value = null;
  dialogMaterial.value = true;
};

const guardarMaterial = async () => {
  if (!materialForm.value.titulo || materialForm.value.precio < 0) {
    $q.notify({ type: 'warning', message: 'Falta el título o el precio' });
    return;
  }

  guardandoMaterial.value = true;
  try {
    if (archivoPortada.value) {
      const imgName = `portada_${Date.now()}_${archivoPortada.value.name}`;
      const { data: imgData, error: imgErr } = await supabase.storage
        .from('portadas_materiales')
        .upload(imgName, archivoPortada.value);
      if (imgErr) throw imgErr;
      const {
        data: { publicUrl },
      } = supabase.storage.from('portadas_materiales').getPublicUrl(imgData.path);
      materialForm.value.imagen_portada = publicUrl;
    }

    if (archivoPdf.value) {
      const pdfName = `pdf_${Date.now()}_${archivoPdf.value.name}`;
      const { data: pdfData, error: pdfErr } = await supabase.storage
        .from('pdfs_materiales')
        .upload(pdfName, archivoPdf.value);
      if (pdfErr) throw pdfErr;
      materialForm.value.archivo_pdf = pdfData.path;
    }

    if (materialForm.value.id) {
      const { error } = await supabase
        .from('materiales_didacticos')
        .update(materialForm.value)
        .eq('id', materialForm.value.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('materiales_didacticos').insert([materialForm.value]);
      if (error) throw error;
    }

    $q.notify({ type: 'positive', message: 'Material guardado con éxito' });
    dialogMaterial.value = false;
    await cargarMateriales();
  } catch (error) {
    console.error(error);
    const errorMessage =
      error instanceof Error ? error.message : 'Ha ocurrido un error desconocido';
    $q.notify({ type: 'negative', message: 'Error: ' + errorMessage });
  } finally {
    guardandoMaterial.value = false;
  }
};

const eliminarMaterial = (id?: number) => {
  if (!id) return;
  $q.dialog({ title: 'Confirmar', message: '¿Borrar este cuaderno?', cancel: true }).onOk(() => {
    void (async () => {
      try {
        const { error } = await supabase.from('materiales_didacticos').delete().eq('id', id);
        if (error) throw error;
        $q.notify({ type: 'positive', message: 'Borrado' });
        await cargarMateriales();
      } catch (err) {
        console.error(err);
        $q.notify({ type: 'negative', message: 'Error al borrar el material' });
      }
    })();
  });
};

onMounted(async (): Promise<void> => {
  await cargarUsuario();
  await cargarDatosCalendario();
  await cargarReservas();
  void cargarMateriales();
  void cargarAvisosMenu();
  await cargarUsuario();
  subscription = supabase
    .channel('calendario-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'Calendario',
      },
      () => {
        void cargarDatosCalendario();
      },
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'reservas',
      },
      () => {
        void cargarReservas();
      },
    )
    .subscribe();
});

// Computed para reservas filtradas y paginadas
const reservasFiltradas = computed(() => {
  let resultado = [...reservasActivas.value];

  // Filtro por nombre, email o id del alumno
  if (filtroReservas.value.userId) {
    const q = filtroReservas.value.userId.toLowerCase();
    resultado = resultado.filter((r) => {
      const a = alumnos.value[r.user_id];
      return [r.user_id, a?.nombre, a?.email].some((v) => v?.toLowerCase().includes(q));
    });
  }

  // Filtro por tipo
  if (filtroReservas.value.tipo && filtroReservas.value.tipo !== 'Todos') {
    resultado = resultado.filter((r) => r.tipo === filtroReservas.value.tipo);
  }

  // Filtro por fecha desde (con validación)
  if (filtroReservas.value.fechaDesde) {
    const fechaDesde = filtroReservas.value.fechaDesde;
    resultado = resultado.filter((r) => r.fecha >= fechaDesde);
  }

  // Paginación
  const inicio = (paginaActual.value - 1) * itemsPorPagina;
  const fin = inicio + itemsPorPagina;
  return resultado.slice(inicio, fin);
});

const totalPaginas = computed(() => {
  const total = reservasActivas.value.length;
  return Math.ceil(total / itemsPorPagina);
});

// Funciones auxiliares para Clases Particulares
const getColorTipo = (tipo?: string): string => {
  switch (tipo) {
    case 'Individual':
      return 'primary';
    case 'Grupal':
      return 'secondary';
    case 'Conversación':
      return 'accent';
    default:
      return 'grey';
  }
};

const truncarUserId = (userId: string): string => {
  return userId.length > 20 ? userId.substring(0, 20) + '...' : userId;
};

const truncarStripeId = (stripeId?: string): string => {
  if (!stripeId) return 'N/A';
  return stripeId.length > 25 ? stripeId.substring(0, 25) + '...' : stripeId;
};

const formatFechaReserva = (fecha: string): string => {
  return new Date(fecha).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const editarReserva = (reserva: Reserva): void => {
  reservaFormulario.value = { ...reserva };
  dialogEditarReserva.value = true;
};

const cerrarDialogEditar = (): void => {
  dialogEditarReserva.value = false;
  reservaFormulario.value = {
    user_id: '',
    fecha: '',
    hora: '',
    tipo: '',
    precio: 0,
    stripe_payment_intent: '',
  };
};

const guardarReserva = async (): Promise<void> => {
  if (!reservaFormulario.value.id) return;

  guardandoReserva.value = true;
  try {
    const { error } = await supabase
      .from('reservas')
      .update({
        fecha: reservaFormulario.value.fecha,
        hora: reservaFormulario.value.hora,
        tipo: reservaFormulario.value.tipo,
        precio: reservaFormulario.value.precio,
      })
      .eq('id', reservaFormulario.value.id);

    if (error) throw error;

    $q.notify({
      type: 'positive',
      message: 'Reserva actualizada correctamente',
      timeout: 2000,
    });

    await cargarReservas();
    cerrarDialogEditar();
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    $q.notify({
      type: 'negative',
      message: `Error al actualizar: ${errorMessage}`,
      timeout: 3000,
    });
  } finally {
    guardandoReserva.value = false;
  }
};

const eliminarReserva = (id: number): void => {
  $q.dialog({
    title: 'Confirmar eliminación',
    message: '¿Estás seguro de eliminar esta reserva?',
    persistent: true,
    ok: {
      label: 'Eliminar',
      color: 'negative',
    },
    cancel: {
      label: 'Cancelar',
      flat: true,
    },
  }).onOk(() => {
    void (async () => {
      try {
        const { error } = await supabase.from('reservas').delete().eq('id', id);

        if (error) throw error;

        $q.notify({
          type: 'positive',
          message: 'Reserva eliminada correctamente',
          timeout: 2000,
        });

        await cargarReservas();
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
        $q.notify({
          type: 'negative',
          message: `Error al eliminar: ${errorMessage}`,
          timeout: 3000,
        });
      }
    })();
  });
};

// Cargar reservas desde Supabase
const cargarReservas = async (): Promise<void> => {
  try {
    const fechaActual = hoyMadridISO();

    const { data, error } = await supabase
      .from('reservas')
      .select('*')
      .gte('fecha', fechaActual)
      .neq('estado', 'cancelada')
      .order('fecha', { ascending: true })
      .order('hora', { ascending: true });

    if (error) throw error;

    reservasActivas.value = data || [];

    // Nombre y email de cada alumno (antes solo se veía el User ID)
    const ids = [...new Set(reservasActivas.value.map((r) => r.user_id))];
    if (ids.length > 0) {
      const { data: perfiles } = await supabase
        .from('datos_usuarios')
        .select('user_id, nombre, apellido1, email')
        .in('user_id', ids);
      alumnos.value = Object.fromEntries(
        ((perfiles ?? []) as PerfilUsuario[]).map((p) => [
          p.user_id,
          { nombre: [p.nombre, p.apellido1].filter(Boolean).join(' '), email: p.email ?? '' },
        ]),
      );
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    $q.notify({
      type: 'negative',
      message: `Error al cargar reservas: ${errorMessage}`,
      timeout: 3000,
    });
  }
};

onUnmounted(() => {
  if (subscription) {
    void subscription.unsubscribe();
  }
});

watch(
  () => configuracion.value.tipoDia,
  (nuevoTipo, tipoAnterior) => {
    if (nuevoTipo === tipoAnterior) return;
    if (cargandoConfiguracion.value) return; // No interferir durante carga de BD

    // Solo auto-rellenar horarios cuando el usuario cambia manualmente el tipo
    if (nuevoTipo === 'laborable') {
      configuracion.value.horariosSeleccionados = [...todosLosHorarios];
    } else if (nuevoTipo === 'festivo' || nuevoTipo === 'especial') {
      configuracion.value.horariosSeleccionados = [];
    }
  },
);
</script>

<style scoped>
/* 🔧 SOLUCIÓN DEFINITIVA PARA TAMAÑOS DE CELDAS */
.calendario-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  width: 100%;
}

.celda-dia {
  width: 100%;
  height: 50px;
  border-radius: 8px;
}

.dia-calendario {
  border: 2px solid #e0e0e0;
  background-color: #ffffff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dia-calendario:hover {
  background-color: #e3f2fd;
  border-color: #2196f3;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.dia-seleccionado {
  background: linear-gradient(135deg, #4caf50, #388e3c) !important;
  border-color: #2e7d32 !important;
  color: white;
  transform: scale(1.05);
}

.dia-hoy {
  border: 3px solid #ff9800 !important;
  background-color: #fff3e0 !important;
  font-weight: bold;
}

.dia-vacio {
  background-color: #f5f5f5;
  border: 2px dashed #e0e0e0;
  cursor: default;
}

.contenido-dia {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  gap: 6px;
}

.numero-dia {
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1;
}

.dia-seleccionado .numero-dia {
  color: white;
  font-weight: 700;
}

/* 🔴 INDICADORES MÁS VISIBLES */
.indicador-tipo {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.tipo-laborable {
  background-color: #2196f3;
}

.tipo-festivo {
  background-color: #f44336;
}

.tipo-especial {
  background-color: #ff9800;
}

.dia-seleccionado .indicador-tipo {
  border-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

/* 🔧 MENÚ LATERAL */
.sticky-menu {
  position: sticky;
  top: 20px;
  z-index: 100;
}

.menu-lateral {
  border-radius: 8px;
}

.menu-item {
  border-radius: 8px;
  margin: 4px 8px;
  transition: all 0.3s ease;
}

.menu-item:hover {
  background-color: #e3f2fd;
  transform: translateX(5px);
}

.menu-item.q-item--active {
  background-color: #1976d2;
  color: white;
}

.menu-item.q-item--active .q-icon {
  color: white;
}

/* 📱 RESPONSIVE MEJORADO */
@media (max-width: 1024px) {
  .celda-dia {
    height: 70px;
    padding: 4px;
  }

  .numero-dia {
    font-size: 1rem;
  }

  .indicador-tipo {
    width: 18px;
    height: 18px;
  }
}

@media (max-width: 768px) {
  .calendario-grid {
    gap: 2px;
  }

  .celda-dia {
    height: 60px;
    padding: 3px;
  }

  .numero-dia {
    font-size: 0.9rem;
  }

  .indicador-tipo {
    width: 16px;
    height: 16px;
  }

  .contenido-dia {
    gap: 4px;
  }

  .sticky-menu {
    position: relative;
    top: 0;
    margin-bottom: 20px;
  }
}

@media (max-width: 480px) {
  .celda-dia {
    height: 50px;
    padding: 2px;
  }

  .numero-dia {
    font-size: 0.8rem;
  }

  .indicador-tipo {
    width: 14px;
    height: 14px;
    border-width: 1px;
  }

  .contenido-dia {
    gap: 2px;
  }
}

/* 🔧 FORZAR TAMAÑOS EN CASO DE CONFLICTOS */
:deep(.q-page) {
  min-height: calc(100vh - 50px);
}

:deep(.q-card) {
  overflow: visible;
}

:deep(.q-card-section) {
  padding: 16px;
}

/* Estilos para estados de carga */
.celda-dia.cargando {
  opacity: 0.6;
  cursor: wait;
}

.celda-dia.deshabilitado {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Efectos visuales mejorados */
.dia-calendario:active {
  transform: scale(0.95);
  transition: transform 0.1s ease;
}

/* Animación para nuevos días seleccionados */
@keyframes seleccionarDia {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1.05);
  }
}

.dia-seleccionado {
  animation: seleccionarDia 0.3s ease-out;
}

/* Mejora para días vacíos */
.dia-vacio:hover {
  transform: none;
  background-color: #f5f5f5;
  cursor: default;
}

/* Asegurar que el grid ocupe espacio consistente */
.calendario-grid::after {
  content: '';
  flex: auto;
}

/* Contenedor principal del calendario */
:deep(.calendario-container) {
  min-height: 500px;
  display: flex;
  flex-direction: column;
}

/* Estilos para las secciones de contenido */
.seccion-contenido {
  min-height: 600px;
}
</style>
