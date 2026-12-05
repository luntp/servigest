import { sumarHoras } from "./formato.js"

const HORAS_POR_PRIORIDAD = {
  critica: 4,
  alta: 8,
  media: 24,
  baja: 72,
}

export const ESTADOS_ABIERTOS = [
  "registrada",
  "aprobada",
  "asignada",
  "en_proceso",
  "pendiente_informacion",
  "resuelta",
]

export const ESTADOS_ACTIVOS = ["asignada", "en_proceso", "pendiente_informacion"]

export const ESTADOS_VENCIBLES = [
  "registrada",
  "aprobada",
  "asignada",
  "en_proceso",
  "pendiente_informacion",
]

export const TRANSICIONES = {
  registrada: ["aprobada", "asignada", "cancelada"],
  aprobada: ["asignada", "cancelada"],
  asignada: ["en_proceso", "pendiente_informacion", "cancelada"],
  en_proceso: ["pendiente_informacion", "resuelta", "cancelada"],
  pendiente_informacion: ["en_proceso", "resuelta", "cancelada"],
  resuelta: ["cerrada", "en_proceso"],
  cerrada: [],
  cancelada: [],
}

export function esAbierta(estado) {
  return ESTADOS_ABIERTOS.includes(estado)
}

export function calcularFechaLimite(fechaRegistro, prioridad) {
  const horas = HORAS_POR_PRIORIDAD[prioridad] || 24
  return sumarHoras(fechaRegistro, horas)
}

export function estaVencida(solicitud) {
  if (!solicitud.fechaLimite) return false
  if (!ESTADOS_VENCIBLES.includes(solicitud.estado)) return false
  return new Date(solicitud.fechaLimite).getTime() < Date.now()
}
