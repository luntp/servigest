import { useEffect, useRef, useState } from "react"
import { clienteFetch, obtenerToken } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"

export function combinarNotificaciones(locales, recibidas) {
  const porId = new Map()
  ;[...(Array.isArray(locales) ? locales : []), ...(Array.isArray(recibidas) ? recibidas : [])]
    .forEach((notificacion) => {
      if (notificacion?.id !== undefined) porId.set(notificacion.id, notificacion)
    })
  return Array.from(porId.values())
}

export function useNotificaciones() {
  const entorno = typeof import.meta.env === "object" ? import.meta.env : {}
  const urlSse = entorno.VITE_NOTIFICACIONES_SSE_URL
  const [notificaciones, setNotificaciones] = useState([])
  const [estadoConexion, setEstadoConexion] = useState(urlSse ? "desconectado" : "pendiente-contrato")
  const [error, setError] = useState(
    urlSse ? null : new Error("El endpoint SSE de notificaciones no está definido por el contrato aprobado.")
  )
  const conexionRef = useRef(null)
  const token = obtenerToken()

  useEffect(() => {
    if (!obtenerToken()) return undefined

    clienteFetch(ENDPOINTS.notificaciones.listado)
      .then((respuesta) => {
        const datos = respuesta?.data
        if (Array.isArray(datos)) setNotificaciones(datos)
      })
      .catch((error) => setError(error))

    if (!urlSse) {
      return undefined
    }
    if (!obtenerToken()) {
      return undefined
    }

    const evento = new EventSource(urlSse)
    conexionRef.current = evento

    evento.onopen = () => setEstadoConexion("conectado")
    evento.onerror = () => setEstadoConexion("error")
    evento.onmessage = (mensaje) => {
      try {
        const datos = JSON.parse(mensaje.data)
        setNotificaciones((actuales) => [datos, ...actuales])
      } catch (eventError) {
        setError(eventError)
      }
    }

    return () => {
      evento.close()
      conexionRef.current = null
    }
  }, [token, urlSse])

  return { notificaciones, estadoConexion, error, ENDPOINTS }
}
