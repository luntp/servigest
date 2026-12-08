import { useEffect, useRef, useState } from "react"
import { obtenerToken } from "../api/cliente.js"
import { ENDPOINTS } from "../api/endpoints.js"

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
