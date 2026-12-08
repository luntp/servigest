import { clienteFetch } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"

export async function obtenerIndicadoresDashboard() {
  const respuesta = await clienteFetch(ENDPOINTS.dashboard.indicadores)
  return respuesta?.data ?? respuesta
}
