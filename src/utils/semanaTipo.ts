/**
 * Semana tipo de Paula y su aplicación al calendario de clases (tabla "Calendario": una
 * fila por fecha con tipo_dia y horario, hora de Madrid).
 *
 * La semana no se guarda aparte: se deduce de los días ya configurados. Qué significa cada
 * tipo_dia al rellenar:
 *   laborable  día puesto por la semana tipo: se actualiza con ella
 *   especial   día cambiado a mano: se respeta si sus horas no son las de la semana
 *   festivo    día cerrado (vacaciones, festivos): se respeta siempre
 */
import { sumarDiasISO } from './zonaHoraria';

export type TipoDia = 'laborable' | 'especial' | 'festivo';

export interface DiaCalendario {
  fecha: string;
  tipo_dia: TipoDia;
  horario: string[];
}

/** Horas abiertas por día de la semana: índice 0 = lunes … 6 = domingo. */
export type Semana = string[][];

export interface Plan {
  /** Filas que hay que guardar (solo las que cambian). */
  cambios: DiaCalendario[];
  /** De los cambios: días que quedan con horas y días que se cierran por la semana. */
  abiertos: number;
  cerrados: number;
  /** Días que no se tocan. */
  festivos: string[];
  manuales: string[];
}

const SEMANAS_MUESTRA = 8;

export const semanaVacia = (): Semana => Array.from({ length: 7 }, () => []);

export const ordenarHoras = (horas: string[]): string[] =>
  [...new Set(horas.map((h) => h.slice(0, 5)))].sort();

export const mismasHoras = (a: string[], b: string[]): boolean =>
  ordenarHoras(a).join() === ordenarHoras(b).join();

/** 0 = lunes … 6 = domingo, sin depender de la zona del navegador. */
export function indiceDia(fecha: string): number {
  const [y = 1970, m = 1, d = 1] = fecha.split('-').map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

export function rangoFechas(desde: string, hasta: string): string[] {
  const fechas: string[] = [];
  // Tope de seguridad: dos años
  for (let f = desde, i = 0; f <= hasta && i <= 731; f = sumarDiasISO(f, 1), i++) fechas.push(f);
  return fechas;
}

/**
 * Semana tipo actual: para cada día de la semana, el horario que más se repite en las
 * próximas semanas configuradas (o en las últimas, si no hay ninguna por delante).
 */
export function deducirSemana(dias: DiaCalendario[], hoy: string): Semana {
  const utiles = dias
    .filter((d) => d.tipo_dia !== 'festivo')
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const futuros = utiles.filter((d) => d.fecha >= hoy);
  const base = futuros.length ? futuros : utiles.filter((d) => d.fecha < hoy).reverse();

  return semanaVacia().map((_, dia) => {
    const cuenta = new Map<string, number>();
    for (const d of base.filter((x) => indiceDia(x.fecha) === dia).slice(0, SEMANAS_MUESTRA)) {
      const clave = ordenarHoras(d.horario).join();
      cuenta.set(clave, (cuenta.get(clave) ?? 0) + 1);
    }
    let mejor = '';
    let veces = 0;
    for (const [clave, n] of cuenta) if (n > veces) [mejor, veces] = [clave, n];
    return mejor ? mejor.split(',') : [];
  });
}

export function planificarSemana(opciones: {
  dias: DiaCalendario[];
  semana: Semana;
  /** Semana que había antes de los cambios: sirve para saber qué días se tocaron a mano. */
  anterior: Semana;
  desde: string;
  hasta: string;
  incluirManuales?: boolean;
  incluirFestivos?: boolean;
}): Plan {
  const { dias, semana, anterior, desde, hasta } = opciones;
  const porFecha = new Map(dias.map((d) => [d.fecha, d]));
  const plan: Plan = { cambios: [], abiertos: 0, cerrados: 0, festivos: [], manuales: [] };

  for (const fecha of rangoFechas(desde, hasta)) {
    const i = indiceDia(fecha);
    const horas = ordenarHoras(semana[i] ?? []);
    const actual = porFecha.get(fecha);

    if (actual?.tipo_dia === 'festivo' && !opciones.incluirFestivos) {
      plan.festivos.push(fecha);
      continue;
    }
    if (
      actual?.tipo_dia === 'especial' &&
      !mismasHoras(actual.horario, anterior[i] ?? []) &&
      !mismasHoras(actual.horario, horas) &&
      !opciones.incluirManuales
    ) {
      plan.manuales.push(fecha);
      continue;
    }
    // Sin cambios: ya está así (un día sin fila y sin horas tampoco necesita fila)
    const yaCerrado = !actual || actual.tipo_dia === 'festivo' || !actual.horario.length;
    if (horas.length ? !yaCerrado && mismasHoras(actual.horario, horas) : yaCerrado) continue;

    plan.cambios.push({ fecha, tipo_dia: 'laborable', horario: horas });
    if (horas.length) plan.abiertos++;
    else plan.cerrados++;
  }
  return plan;
}

/** Cierra todos los días del rango (vacaciones o festivos). */
export function planificarCierre(
  dias: DiaCalendario[],
  desde: string,
  hasta: string,
): DiaCalendario[] {
  const porFecha = new Map(dias.map((d) => [d.fecha, d]));
  return rangoFechas(desde, hasta)
    .filter((f) => porFecha.get(f)?.tipo_dia !== 'festivo')
    .map((fecha) => ({ fecha, tipo_dia: 'festivo', horario: [] }));
}

/** Clases reservadas que quedan fuera del horario tras los cambios (siguen en pie). */
export function reservasFuera<T extends { fecha: string; hora: string }>(
  reservas: T[],
  cambios: DiaCalendario[],
): T[] {
  const porFecha = new Map(cambios.map((c) => [c.fecha, new Set(c.horario)]));
  return reservas.filter((r) => {
    const horas = porFecha.get(r.fecha);
    return !!horas && !horas.has(r.hora.slice(0, 5));
  });
}
