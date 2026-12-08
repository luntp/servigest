import { obtenerIndicadoresDashboard } from "../repositories/dashboard_repository.js"

export function transformarIndicadoresDashboard(datos) {
  if (!datos || typeof datos !== "object" || Array.isArray(datos)) return null
  if (Object.keys(datos).length === 0) return null
  return datos
}

export async function cargarIndicadoresDashboard() {
  const datos = await obtenerIndicadoresDashboard()
  return transformarIndicadoresDashboard(datos)
}
