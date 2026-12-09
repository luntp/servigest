import { obtenerIndicadoresDashboard } from "../repositories/dashboard_repository.js"

export function transformarIndicadoresDashboard(datos) {
  if (!datos || typeof datos !== "object") return null
  if (Object.keys(datos).length === 0) return null
  return datos
}

export async function cargarIndicadoresDashboard(filtros = {}) {
  const datos = await obtenerIndicadoresDashboard(filtros)
  return transformarIndicadoresDashboard(datos)
}
