import { obtenerIndicadoresDashboard } from "../repositories/dashboard_repository.js"

export function transformarIndicadoresDashboard(datos) {
  if (!datos || typeof datos !== "object") return null

  if (datos.resumen || datos.indicadores || datos.solicitudesPorEstado) {
    return datos
  }

  return null
}

export async function cargarIndicadoresDashboard() {
  const datos = await obtenerIndicadoresDashboard()
  return transformarIndicadoresDashboard(datos)
}
