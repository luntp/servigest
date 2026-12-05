import { ESTADOS_SOLICITUD, PRIORIDADES } from "./formato.js"
import { esAbierta, estaVencida, ESTADOS_ACTIVOS } from "./plazos.js"

function horasEntre(inicio, fin) {
  return (new Date(fin).getTime() - new Date(inicio).getTime()) / 3600000
}

export function resumenIndicadores(solicitudes) {
  const total = solicitudes.length
  const abiertas = solicitudes.filter((solicitud) => esAbierta(solicitud.estado)).length
  const vencidas = solicitudes.filter((solicitud) => estaVencida(solicitud)).length

  const finalizadas = solicitudes.filter(
    (solicitud) =>
      (solicitud.estado === "cerrada" || solicitud.estado === "resuelta") &&
      solicitud.fechaCierre
  )

  const dentroDePlazo = finalizadas.filter(
    (solicitud) =>
      new Date(solicitud.fechaCierre).getTime() <= new Date(solicitud.fechaLimite).getTime()
  ).length

  const cumplimiento = finalizadas.length
    ? Math.round((dentroDePlazo / finalizadas.length) * 100)
    : 0

  let totalHoras = 0
  finalizadas.forEach((solicitud) => {
    totalHoras = totalHoras + horasEntre(solicitud.fechaRegistro, solicitud.fechaCierre)
  })

  const promedioHoras = finalizadas.length ? Math.round(totalHoras / finalizadas.length) : 0

  return { total, abiertas, vencidas, cumplimiento, promedioHoras, finalizadas: finalizadas.length }
}

export function contarPorEstado(solicitudes) {
  const total = solicitudes.length
  return ESTADOS_SOLICITUD.map((estado) => {
    const cantidad = solicitudes.filter((solicitud) => solicitud.estado === estado.valor).length
    return {
      valor: estado.valor,
      etiqueta: estado.etiqueta,
      total: cantidad,
      porcentaje: total ? Math.round((cantidad / total) * 100) : 0,
    }
  })
}

export function contarPorPrioridad(solicitudes) {
  const total = solicitudes.length
  return PRIORIDADES.map((prioridad) => {
    const cantidad = solicitudes.filter(
      (solicitud) => solicitud.prioridad === prioridad.valor
    ).length
    return {
      valor: prioridad.valor,
      etiqueta: prioridad.etiqueta,
      total: cantidad,
      porcentaje: total ? Math.round((cantidad / total) * 100) : 0,
    }
  })
}

export function cargaPorTecnico(solicitudes, tecnicos) {
  return tecnicos.map((tecnico) => {
    const activas = solicitudes.filter(
      (solicitud) =>
        solicitud.tecnicoId === tecnico.id && ESTADOS_ACTIVOS.includes(solicitud.estado)
    ).length
    const maximo = tecnico.cargaMaxima || 1
    return {
      tecnicoId: tecnico.id,
      nombre: tecnico.nombre,
      activas,
      maximo,
      porcentaje: Math.min(100, Math.round((activas / maximo) * 100)),
      completa: activas >= maximo,
    }
  })
}

export function solicitudesVencidas(solicitudes) {
  return solicitudes
    .filter((solicitud) => estaVencida(solicitud))
    .sort((a, b) => new Date(a.fechaLimite).getTime() - new Date(b.fechaLimite).getTime())
}
