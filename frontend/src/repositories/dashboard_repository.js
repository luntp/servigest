import { clienteFetch } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"

export async function obtenerIndicadoresDashboard(filtros = {}) {
  const parametros = new URLSearchParams()

  if (filtros.desde) parametros.set("desde", filtros.desde)
  if (filtros.hasta) parametros.set("hasta", filtros.hasta)

  const consulta = parametros.toString()
  const ruta = consulta
    ? `${ENDPOINTS.dashboard.indicadores}?${consulta}`
    : ENDPOINTS.dashboard.indicadores

  const respuesta = await clienteFetch(ruta)
  return respuesta?.data ?? respuesta
}
