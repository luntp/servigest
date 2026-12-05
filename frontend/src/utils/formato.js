export const ESTADOS_SOLICITUD = [
  { valor: "registrada", etiqueta: "Registrada" },
  { valor: "aprobada", etiqueta: "Aprobada" },
  { valor: "asignada", etiqueta: "Asignada" },
  { valor: "en_proceso", etiqueta: "En proceso" },
  { valor: "pendiente_informacion", etiqueta: "Pendiente de información" },
  { valor: "resuelta", etiqueta: "Resuelta" },
  { valor: "cerrada", etiqueta: "Cerrada" },
  { valor: "cancelada", etiqueta: "Cancelada" },
]

export const PRIORIDADES = [
  { valor: "baja", etiqueta: "Baja" },
  { valor: "media", etiqueta: "Media" },
  { valor: "alta", etiqueta: "Alta" },
  { valor: "critica", etiqueta: "Crítica" },
]

export const ROLES = [
  { valor: "administrador", etiqueta: "Administrador" },
  { valor: "coordinador", etiqueta: "Coordinador" },
  { valor: "tecnico", etiqueta: "Técnico" },
  { valor: "cliente", etiqueta: "Cliente" },
]

export const DISPONIBILIDADES = [
  { valor: "disponible", etiqueta: "Disponible" },
  { valor: "ocupado", etiqueta: "Ocupado" },
  { valor: "inactivo", etiqueta: "Inactivo" },
]

const TONOS_ESTADO = {
  registrada: "info",
  aprobada: "info",
  asignada: "warning",
  en_proceso: "warning",
  pendiente_informacion: "warning",
  resuelta: "success",
  cerrada: "success",
  cancelada: "neutral",
}

const TONOS_PRIORIDAD = {
  baja: "neutral",
  media: "info",
  alta: "warning",
  critica: "error",
}

function dosDigitos(numero) {
  return numero < 10 ? "0" + numero : String(numero)
}

export function aISO(fecha) {
  return (
    fecha.getFullYear() +
    "-" +
    dosDigitos(fecha.getMonth() + 1) +
    "-" +
    dosDigitos(fecha.getDate()) +
    "T" +
    dosDigitos(fecha.getHours()) +
    ":" +
    dosDigitos(fecha.getMinutes()) +
    ":00"
  )
}

export function hoyISO() {
  return aISO(new Date())
}

export function sumarHoras(iso, horas) {
  const fecha = new Date(iso)
  fecha.setHours(fecha.getHours() + horas)
  return aISO(fecha)
}

export function formatearFecha(iso, conHora = true) {
  if (!iso) return "—"
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return "—"
  const base =
    dosDigitos(fecha.getDate()) +
    "/" +
    dosDigitos(fecha.getMonth() + 1) +
    "/" +
    fecha.getFullYear()
  if (!conHora) return base
  return base + " " + dosDigitos(fecha.getHours()) + ":" + dosDigitos(fecha.getMinutes())
}

export function etiquetaEstado(valor) {
  const encontrado = ESTADOS_SOLICITUD.find((estado) => estado.valor === valor)
  return encontrado ? encontrado.etiqueta : valor
}

export function tonoEstado(valor) {
  return TONOS_ESTADO[valor] || "neutral"
}

export function etiquetaPrioridad(valor) {
  const encontrada = PRIORIDADES.find((prioridad) => prioridad.valor === valor)
  return encontrada ? encontrada.etiqueta : valor
}

export function tonoPrioridad(valor) {
  return TONOS_PRIORIDAD[valor] || "neutral"
}

export function etiquetaRol(valor) {
  const encontrado = ROLES.find((rol) => rol.valor === valor)
  return encontrado ? encontrado.etiqueta : valor
}

export function etiquetaDisponibilidad(valor) {
  const encontrada = DISPONIBILIDADES.find((item) => item.valor === valor)
  return encontrada ? encontrada.etiqueta : valor
}
