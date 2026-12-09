import { useEffect, useState } from "react"
import { clienteFetch, obtenerToken } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"

export function combinarNotificaciones(locales, recibidas) {
  const porId = new Map()
  const sinId = []
  const entradas = [
    ...(Array.isArray(locales) ? locales : []),
    ...(Array.isArray(recibidas) ? recibidas : []),
  ]
  entradas.forEach((notificacion) => {
    if (notificacion?.id === undefined) {
      sinId.push(notificacion)
    } else {
      porId.set(notificacion.id, notificacion)
    }
  })
  return [...porId.values(), ...sinId]
}

export function useNotificaciones() {
  const token = obtenerToken()
  const [resultado, setResultado] = useState({
    token: null,
    notificaciones: [],
    error: null,
  })
  const notificaciones = resultado.token === token ? resultado.notificaciones : []
  const errorApi = resultado.token === token ? resultado.error : null
  const cargando = Boolean(token && resultado.token !== token)
  const estadoConexion = "pendiente de endpoint y autenticación SSE"
  const errorSse = new Error(
    "SSE está deshabilitado hasta que el backend defina el endpoint, formato del evento y autenticación compatible."
  )

  useEffect(() => {
    let activo = true
    if (!token) return undefined

    clienteFetch(ENDPOINTS.notificaciones.listado)
      .then((respuesta) => {
        const datos = respuesta?.data
        if (!activo) return
        if (Array.isArray(datos)) {
          setResultado((actual) => ({
            token,
            notificaciones: combinarNotificaciones(
              actual.token === token ? actual.notificaciones : [],
              datos
            ),
            error: null,
          }))
        } else {
          setResultado({
            token,
            notificaciones: [],
            error: new Error("La respuesta de notificaciones no contiene una lista reconocida."),
          })
        }
      })
      .catch((error) => {
        if (activo) setResultado({ token, notificaciones: [], error })
      })

    return () => {
      activo = false
    }
  }, [token])

  return { notificaciones, errorApi, cargando, estadoConexion, errorSse }
}
